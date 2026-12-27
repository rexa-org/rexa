import { Response } from 'express';
import ExchangeRequest from '../models/Request';
import { Reward } from '../models/reward.model';
import { User } from '../models/user.model';
import { Transaction } from '../models/transaction.model';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth';
import { HttpError } from '../utils/http';
import { inTransaction } from '../utils/transaction';

const sendError = (res: Response, error: unknown, fallback: string) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(fallback, error);
  res.status(500).json({ message: fallback });
};

export const createRequest = async (req: AuthRequest, res: Response) => {
  const senderId = req.user?.userId;
  if (!senderId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  const { rewardId } = req.params;
  const { offeredRewardId, offeredPoints, message } = req.body;
  const points = offeredPoints === undefined || offeredPoints === '' ? 0 : Number(offeredPoints);
  if (!Number.isInteger(points) || points < 0) {
    return res.status(400).json({ message: 'Offered points must be a whole number of 0 or more' });
  }

  try {
    const request = await inTransaction(async (session) => {
      const now = new Date();
      const open = { status: 'available' as const, isActive: true, expiryDate: { $gt: now } };

      const reward = await Reward.findById(rewardId).session(session);
      if (!reward) throw new HttpError(404, 'Reward not found');
      if (reward.owner.toString() === senderId) throw new HttpError(400, 'Cannot request your own reward');

      // Claiming with a conditional update stops two offers from taking the same reward.
      const claimed = await Reward.updateOne({ _id: reward._id, ...open }, { status: 'pending' }, { session });
      if (claimed.modifiedCount !== 1) throw new HttpError(409, 'Reward is not available for exchange');

      if (offeredRewardId) {
        const offered = await Reward.updateOne(
          { _id: offeredRewardId, owner: senderId, ...open },
          { status: 'pending' },
          { session }
        );
        if (offered.modifiedCount !== 1) {
          throw new HttpError(400, 'Offered reward is not yours or is not available');
        }
      }

      if (points > 0) {
        const sender = await User.exists({ _id: senderId, points: { $gte: points } }).session(session);
        if (!sender) throw new HttpError(400, 'Insufficient points to offer');
      }

      const [created] = await ExchangeRequest.create(
        [{ reward: reward._id, sender: senderId, receiver: reward.owner, offeredReward: offeredRewardId || undefined, offeredPoints: points, message }],
        { session }
      );
      return created;
    });

    const created = request;
    await created.populate('sender', 'name email');
    await created.populate('reward', '-code');
    if (offeredRewardId) {
      await created.populate('offeredReward', '-code');
    }
    res.status(201).json(created);
  } catch (error) {
    sendError(res, error, 'Error creating request');
  }
};

export const getMyRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const sentRequests = await ExchangeRequest.find({ sender: userId })
      .populate('reward', '-code')
      .populate('offeredReward', '-code')
      .populate('receiver', 'name email trustScore role');

    const receivedRequests = await ExchangeRequest.find({ receiver: userId })
      .populate('reward', '-code')
      .populate('offeredReward', '-code')
      .populate('sender', 'name email trustScore role');

    res.json({
      sent: sentRequests,
      received: receivedRequests
    });
  } catch (error) {
    console.error('Error in getMyRequests:', error);
    res.status(500).json({ message: 'Error fetching requests' });
  }
};

export const getRequestById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const request = await ExchangeRequest.findOne({
      _id: req.params.id,
      $or: [{ sender: userId }, { receiver: userId }]
    })
      .populate('reward', '-code')
      .populate('offeredReward', '-code')
      .populate('sender', 'name email trustScore role')
      .populate('receiver', 'name email trustScore role');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error('Error in getRequestById:', error);
    res.status(500).json({ message: 'Error fetching request' });
  }
};

export const respondToRequest = async (req: AuthRequest, res: Response) => {
  const receiverId = req.user?.userId;
  if (!receiverId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }
  const { response } = req.body;
  if (!['accepted', 'rejected'].includes(response)) {
    return res.status(400).json({ message: 'Invalid response' });
  }

  try {
    const request = await inTransaction(async (session) => {
      // Only one response can move the request out of "pending".
      const request = await ExchangeRequest.findOneAndUpdate(
        { _id: req.params.id, receiver: receiverId, status: 'pending' },
        { status: response },
        { new: true, session }
      );
      if (!request) throw new HttpError(404, 'Request not found');

      const rewardIds = [request.reward, ...(request.offeredReward ? [request.offeredReward] : [])];

      if (response === 'rejected') {
        await Reward.updateMany({ _id: { $in: rewardIds }, status: 'pending' }, { status: 'available' }, { session });
        return request;
      }

      const now = new Date();
      const swap = async (rewardId: mongoose.Types.ObjectId, from: mongoose.Types.ObjectId, to: mongoose.Types.ObjectId) => {
        const reward = await Reward.findOneAndUpdate(
          { _id: rewardId, owner: from, status: 'pending', expiryDate: { $gt: now } },
          { owner: to, status: 'available' },
          { new: true, session }
        );
        if (!reward) throw new HttpError(409, 'A reward in this exchange has expired or is no longer available');
        return reward;
      };
      const reward = await swap(request.reward, request.receiver, request.sender);
      if (request.offeredReward) await swap(request.offeredReward, request.sender, request.receiver);

      const points = request.offeredPoints || 0;
      if (points > 0) {
        const debit = await User.updateOne(
          { _id: request.sender, points: { $gte: points } },
          { $inc: { points: -points, lifetimeSpent: points } },
          { session }
        );
        if (debit.modifiedCount !== 1) throw new HttpError(400, 'Sender has insufficient points to complete exchange');
        await User.updateOne(
          { _id: request.receiver },
          { $inc: { points, lifetimeEarned: points } },
          { session }
        );
      }

      // A completed swap counts as a five-star rating for both sides.
      await User.updateMany(
        { _id: { $in: [request.sender, request.receiver] } },
        { $inc: { ratingsSum: 5, ratingsCount: 1 } },
        { session }
      );

      await Transaction.create(
        [{ fromUser: request.sender, toUser: request.receiver, points: points || reward.points, reward: reward._id, offeredReward: request.offeredReward || undefined, type: 'exchange' }],
        { session }
      );
      return request;
    });

    res.json(request);
  } catch (error) {
    sendError(res, error, 'Error responding to request');
  }
};
