import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Transaction } from '../models/transaction.model';

export const getTransactionHistory = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const transactions = await Transaction.find({
            $or: [
                { fromUser: userId },
                { toUser: userId }
            ]
        })
        .populate('reward', 'title points code description owner redeemedBy')
        .populate('fromUser', 'name')
        .populate('toUser', 'name')
        .sort({ createdAt: -1 })
        .exec();

        // A code is shown only to the person who currently holds or redeemed the reward.
        res.json(transactions.map((transaction) => {
            const entry = transaction.toObject() as any;
            const reward = entry.reward;
            if (reward) {
                if (String(reward.owner) !== userId && String(reward.redeemedBy) !== userId) delete reward.code;
                delete reward.owner;
                delete reward.redeemedBy;
            }
            return entry;
        }));
    } catch (error: any) {
        console.error('Error fetching transaction history:', error);
        res.status(500).json({ 
            message: 'Failed to fetch transaction history',
            error: error.message 
        });
    }
};