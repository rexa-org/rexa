import request from 'supertest';
import mongoose from 'mongoose';

jest.mock('../models/user.model', () => ({
  User: {
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
  },
}));

jest.mock('../models/reward.model', () => ({
  Reward: {
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
  },
}));

jest.mock('../models/transaction.model', () => {
  function MockTransaction(this: Record<string, unknown>, data: Record<string, unknown>) {
    Object.assign(this, data);
  }
  MockTransaction.prototype.save = jest.fn().mockResolvedValue(undefined);
  return { Transaction: MockTransaction };
});

jest.mock('../middleware/auth', () => ({
  auth: (req: any, _res: any, next: any) => {
    req.user = { userId: 'redeemer-id' };
    next();
  },
}));

import app from '../app';
import { User } from '../models/user.model';
import { Reward } from '../models/reward.model';
import { Transaction } from '../models/transaction.model';

const mockedUser = User as unknown as {
  findById: jest.Mock;
  findOneAndUpdate: jest.Mock;
};
const mockedReward = Reward as unknown as {
  findById: jest.Mock;
  findOneAndUpdate: jest.Mock;
};

describe('reward redemption', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(() => {
    mockedUser.findById.mockReset();
    mockedUser.findOneAndUpdate.mockReset();
    mockedReward.findById.mockReset();
    mockedReward.findOneAndUpdate.mockReset();
    (Transaction as any).prototype.save = jest.fn().mockResolvedValue(undefined);
  });

  it('returns 400 when the user has insufficient points', async () => {
    mockedReward.findById.mockResolvedValue({
      _id: 'reward-id',
      points: 500,
      owner: 'owner-id',
    });
    mockedUser.findById
      .mockResolvedValueOnce({ _id: 'redeemer-id', creditBalance: 100 })
      .mockResolvedValueOnce({ _id: 'owner-id', creditBalance: 200 });

    const res = await request(app).post('/api/rewards/reward-id/redeem');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Insufficient points');
    expect(mockedUser.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('redeems a reward and updates balances when funds are enough', async () => {
    mockedReward.findById.mockResolvedValue({
      _id: 'reward-id',
      points: 200,
      owner: 'owner-id',
    });
    mockedUser.findById
      .mockResolvedValueOnce({ _id: 'redeemer-id', creditBalance: 1000 })
      .mockResolvedValueOnce({ _id: 'owner-id', creditBalance: 100 });

    mockedUser.findOneAndUpdate
      .mockResolvedValueOnce({ _id: 'redeemer-id', creditBalance: 800 })
      .mockResolvedValueOnce({ _id: 'owner-id', creditBalance: 300 });
    mockedReward.findOneAndUpdate.mockResolvedValue({
      _id: 'reward-id',
      status: 'redeemed',
    });

    const res = await request(app).post('/api/rewards/reward-id/redeem');

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Reward redeemed successfully');
    expect(mockedUser.findOneAndUpdate).toHaveBeenCalledTimes(2);
    expect((Transaction as any).prototype.save).toHaveBeenCalled();
  });

  it('returns 404 when the reward does not exist', async () => {
    mockedReward.findById.mockResolvedValue(null);

    const res = await request(app).post('/api/rewards/missing/redeem');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Reward not found');
  });
});
