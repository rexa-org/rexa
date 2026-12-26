import { Request, Response } from 'express';
import { Reward } from '../models/reward.model';import type { AuthRequest } from '../middleware/auth';
import mongoose from 'mongoose';
import { User } from '../models/user.model';
import { Transaction } from '../models/transaction.model';
import { HttpError } from '../utils/http';
import { inTransaction } from '../utils/transaction';

export const getAllRewards = async (req: Request, res: Response) => {
    try {
        const { search, category, minPoints, maxPoints, sort } = req.query;
        const query: any = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (category) {
            query.category = category;
        }

        if (minPoints !== undefined || maxPoints !== undefined) {
            query.points = {};
            if (minPoints !== undefined) query.points.$gte = Number(minPoints);
            if (maxPoints !== undefined) query.points.$lte = Number(maxPoints);
        }

        let sortCriteria: any = { createdAt: -1 }; // default: recent
        if (sort === 'points_asc') {
            sortCriteria = { points: 1 };
        } else if (sort === 'points_desc') {
            sortCriteria = { points: -1 };
        } else if (sort === 'recent') {
            sortCriteria = { createdAt: -1 };
        }

        // We fetch rewards but exclude 'code' from listing for security.
        // Users should only see the code once they redeem the reward or if they own it.
        const rewards = await Reward.find(query)
            .select('-code')
            .populate('owner', 'name email trustScore role')
            .populate('category', 'name slug icon')
            .sort(sortCriteria)
            .exec();

        res.json(rewards);
    } catch (error: any) {
        console.error('Error in getAllRewards:', error);
        res.status(500).json({ 
            message: 'Failed to fetch rewards',
            error: error.message 
        });
    }
};

export const getMyRewards = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const rewards = await Reward.find({ owner: userId })
            .populate('owner', 'name email')
            .populate('category', 'name')
            .sort({ createdAt: -1 })
            .lean();

        res.json({ data: rewards, message: 'Rewards retrieved successfully' });
    } catch (error) {
        console.error('Error fetching my rewards:', error);
        res.status(500).json({ message: 'Failed to fetch rewards' });
    }
};

export const getAllAvailableRewards = async (req: Request, res: Response) => {
    try {
        const rewards = await Reward.find({ status: 'available' })
            .select('-code')
            .populate('owner', 'name email trustScore role')
            .populate('category', 'name slug icon')
            .exec();

        res.json(rewards);
    } catch (error: any) {
        console.error('Error in getAllAvailableRewards:', error);
        res.status(500).json({ 
            message: 'Failed to fetch available rewards',
            error: error.message 
        });
    }
};

export const createReward = async (req: AuthRequest, res: Response) => {
    try {
        // Validate category ID format if provided
        if (req.body.category) {
            if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
                return res.status(400).json({
                    message: 'Invalid category selected',
                    errors: {
                        category: 'Please select a valid category'
                    }
                });
            }
        }

        // Basic validation
        const validationErrors: Record<string, string> = {};
        
        if (!req.body.title?.trim()) {
            validationErrors.title = 'Title is required';
        }
        
        if (!req.body.description?.trim()) {
            validationErrors.description = 'Description is required';
        }
        
        if (!req.body.points || req.body.points < 0) {
            validationErrors.points = 'Points must be a positive number';
        }
        
        if (!req.body.code?.trim()) {
            validationErrors.code = 'Reward code is required';
        }
        
        if (!req.body.expiryDate || new Date(req.body.expiryDate) <= new Date()) {
            validationErrors.expiryDate = 'Expiry date must be in the future';
        }

        // If there are validation errors, return them
        if (Object.keys(validationErrors).length > 0) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        // Never let the client set ownership or redemption state
        const { owner: _o, status: _s, redeemedBy: _r, redeemedAt: _ra, isActive: _ia, ...rewardInput } = req.body;
        const reward = new Reward({
            ...rewardInput,
            image_url: req.body.imageUrls?.[0] || req.body.image_url || '',
            owner: req.user?.userId,
            category: req.body.category || null // Make category optional
        });

        await reward.save();
        
        // Populate owner details before sending response
        await reward.populate('owner', 'name email');
        await reward.populate('category');

        res.status(201).json(reward);

    } catch (error: any) {
        console.error('Error creating reward:', error);
        
        // Handle mongoose validation errors
        if (error.name === 'ValidationError') {
            const errors: Record<string, string> = {};
            
            Object.keys(error.errors).forEach(key => {
                errors[key] = error.errors[key].message;
            });

            return res.status(400).json({
                message: 'Validation failed',
                errors
            });
        }

        // Handle duplicate key errors
        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Duplicate value error',
                errors: {
                    [Object.keys(error.keyPattern)[0]]: 'This value already exists'
                }
            });
        }

        res.status(500).json({ 
            message: 'Error creating reward',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

export const getRewardById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const reward = await Reward.findById(req.params.id)
      .populate('owner', 'name email trustScore role');
    
    if (!reward) {
      return res.status(404).json({ message: 'Reward not found' });
    }

    const rewardObj = reward.toObject();
    
    // Secure code field: Only return code if the user is owner or redeemer or admin!
    const isOwner = !!userId && (rewardObj.owner as any)?._id?.toString() === userId;
    const isRedeemer = !!userId && rewardObj.redeemedBy?.toString() === userId;
    
    let isAdmin = false;
    if (userId) {
      const user = await User.findById(userId);
      if (user && user.role === 'admin') {
        isAdmin = true;
      }
    }
    
    if (!isOwner && !isRedeemer && !isAdmin) {
      delete (rewardObj as any).code;
    }
    
    res.json(rewardObj);
  } catch (error) {
    console.error('Error fetching reward details:', error);
    res.status(500).json({ message: 'Error fetching reward' });
  }
};

export const redeemReward = async (req: AuthRequest, res: Response) => {
    const redeemingUserId = req.user?.userId;
    if (!redeemingUserId) {
        return res.status(401).json({ message: 'User not authenticated' });
    }

    try {
        // Balances, ownership and the ledger entry commit together or not at all.
        const result = await inTransaction(async (session) => {
            const now = new Date();
            const reward = await Reward.findById(req.params.id).session(session);
            if (!reward) throw new HttpError(404, 'Reward not found');
            if (reward.owner.toString() === redeemingUserId) {
                throw new HttpError(400, 'You cannot redeem your own reward');
            }
            if (reward.expiryDate <= now) throw new HttpError(400, 'Reward has expired');

            const claimed = await Reward.findOneAndUpdate(
                { _id: reward._id, status: 'available', isActive: true, expiryDate: { $gt: now } },
                { status: 'redeemed', redeemedBy: redeemingUserId, redeemedAt: now, isActive: false },
                { new: true, session }
            );
            if (!claimed) throw new HttpError(409, 'Reward is no longer available');

            const buyer = await User.findOneAndUpdate(
                { _id: redeemingUserId, points: { $gte: claimed.points } },
                { $inc: { points: -claimed.points, redeemedRewards: 1, lifetimeSpent: claimed.points } },
                { new: true, session }
            ).select('points redeemedRewards');
            if (!buyer) throw new HttpError(400, 'Insufficient points');

            const seller = await User.updateOne(
                { _id: claimed.owner },
                { $inc: { points: claimed.points, lifetimeEarned: claimed.points } },
                { session }
            );
            if (seller.matchedCount !== 1) throw new HttpError(404, 'Reward owner not found');

            const [transaction] = await Transaction.create(
                [{ fromUser: buyer._id, toUser: claimed.owner, points: claimed.points, reward: claimed._id, type: 'redemption' }],
                { session }
            );

            return { transaction, updatedRedeemingUser: buyer, updatedReward: claimed };
        });

        res.json({ message: 'Reward redeemed successfully', ...result });
    } catch (error) {
        if (error instanceof HttpError) {
            return res.status(error.status).json({ message: error.message });
        }
        console.error('Error redeeming reward:', error);
        res.status(500).json({ message: 'Failed to redeem reward' });
    }
};

export const updateReward = async (req: AuthRequest, res: Response) => {
    try {
        const reward = await Reward.findById(req.params.id);
        
        if (!reward) {
            return res.status(404).json({ message: 'Reward not found' });
        }

        // Check if user owns the reward
        if (reward.owner.toString() !== req.user?.userId) {
            return res.status(403).json({ message: 'Not authorized to update this reward' });
        }
        if (reward.status !== 'available') {
            return res.status(409).json({ message: 'Only an available reward can be changed' });
        }

        const { owner: _o, status: _s, redeemedBy: _r, redeemedAt: _ra, isActive: _ia, _id: _id, ...updateInput } = req.body;
        const updatedReward = await Reward.findOneAndUpdate(
            { _id: reward._id, owner: req.user?.userId, status: 'available' },
            { ...updateInput },
            { new: true, runValidators: true }
        ).populate('owner', 'name email')
         .populate('category');
        if (!updatedReward) {
            return res.status(409).json({ message: 'Only an available reward can be changed' });
        }

        res.json(updatedReward);
    } catch (error) {
        console.error('Error updating reward:', error);
        res.status(500).json({ message: 'Error updating reward' });
    }
};

export const deleteReward = async (req: AuthRequest, res: Response) => {
    try {
        const reward = await Reward.findById(req.params.id);
        
        if (!reward) {
            return res.status(404).json({ message: 'Reward not found' });
        }

        // Check if user owns the reward
        if (reward.owner.toString() !== req.user?.userId) {
            return res.status(403).json({ message: 'Not authorized to delete this reward' });
        }

        const deleted = await Reward.findOneAndDelete({
            _id: reward._id,
            owner: req.user?.userId,
            status: { $ne: 'pending' },
        });
        if (!deleted) {
            return res.status(409).json({ message: 'This reward is part of a pending exchange' });
        }
        res.json({ message: 'Reward deleted successfully' });
    } catch (error) {
        console.error('Error deleting reward:', error);
        res.status(500).json({ message: 'Error deleting reward' });
    }
};
