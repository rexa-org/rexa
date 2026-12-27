import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let db: MongoMemoryReplSet;
let app: any;
let User: any, Reward: any, Transaction: any, Category: any, ExchangeRequest: any;

const bearer = (user: any) => ({ Authorization: `Bearer ${jwt.sign({ userId: String(user._id) }, 'test-secret')}` });
const makeUser = (name: string, points = 100) =>
    User.create({ name, email: `${name}@example.test`, password: 'synthetic-pass', points, isVerified: true });
const makeReward = (owner: any, extra: object = {}) =>
    Reward.create({ title: 'Synthetic voucher', description: 'Test data', points: 60, code: 'TEST-CODE-1', owner: owner._id, expiryDate: new Date(Date.now() + 86_400_000), ...extra });
const points = async (user: any) => (await User.findById(user._id)).points;

before(async () => {
    db = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    process.env.MONGODB_URI = db.getUri();
    process.env.JWT_SECRET = 'test-secret';
    app = require('../src/app').default;
    ({ User } = require('../src/models/user.model'));
    ({ Reward } = require('../src/models/reward.model'));
    ({ Transaction } = require('../src/models/transaction.model'));
    ({ Category } = require('../src/models/category.model'));
    ExchangeRequest = require('../src/models/Request').default;
    await mongoose.connect(db.getUri());
    await Promise.all([User, Reward, Transaction, Category, ExchangeRequest].map((m) => m.init()));
});

after(async () => {
    await mongoose.disconnect();
    await db.stop();
});

beforeEach(async () => {
    await Promise.all([User, Reward, Transaction, Category, ExchangeRequest].map((m) => m.deleteMany({})));
});

test('redeeming moves points once and returns no password hash', async () => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer')];
    const reward = await makeReward(seller);

    const res = await request(app).post(`/api/rewards/${reward._id}/redeem`).set(bearer(buyer));

    assert.equal(res.status, 200);
    assert.equal(res.body.updatedReward.code, 'TEST-CODE-1');
    assert.ok(!JSON.stringify(res.body).includes('password'));
    assert.equal(await points(buyer), 40);
    assert.equal(await points(seller), 160);
});

test('two buyers cannot both redeem one reward', async () => {
    const seller = await makeUser('seller');
    const buyers = [await makeUser('a'), await makeUser('b')];
    const reward = await makeReward(seller);

    const results = await Promise.all(buyers.map((b) => request(app).post(`/api/rewards/${reward._id}/redeem`).set(bearer(b))));

    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal((await points(buyers[0])) + (await points(buyers[1])) + (await points(seller)), 300);
    assert.equal(await Transaction.countDocuments(), 1);
});

test('a failed ledger write rolls the whole redemption back', async (t) => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer')];
    const reward = await makeReward(seller);
    t.mock.method(Transaction, 'create', async () => { throw new Error('ledger down'); });

    const res = await request(app).post(`/api/rewards/${reward._id}/redeem`).set(bearer(buyer));

    assert.equal(res.status, 500);
    assert.equal(await points(buyer), 100);
    assert.equal(await points(seller), 100);
    assert.equal((await Reward.findById(reward._id)).status, 'available');
});

test('expired and unaffordable rewards are refused', async () => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer', 10)];
    const expired = await makeReward(seller, { expiryDate: new Date(Date.now() - 1000), points: 5 });
    const costly = await makeReward(seller);

    assert.equal((await request(app).post(`/api/rewards/${expired._id}/redeem`).set(bearer(buyer))).status, 400);
    assert.equal((await request(app).post(`/api/rewards/${costly._id}/redeem`).set(bearer(buyer))).status, 400);
    assert.equal((await Reward.findById(costly._id)).status, 'available');
});

test('public and exchange responses never carry a coupon code', async () => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer')];
    const category = await Category.create({ name: 'Food', slug: 'food', icon: 'x', description: 'x' });
    const reward = await makeReward(seller, { category: category._id });

    for (const url of ['/api/rewards', `/api/rewards/${reward._id}`, '/api/categories/food/rewards']) {
        const res = await request(app).get(url);
        assert.equal(res.status, 200, url);
        assert.ok(!JSON.stringify(res.body).includes('TEST-CODE-1'), url);
    }

    const offer = await request(app).post(`/api/requests/${reward._id}`).set(bearer(buyer)).send({ offeredPoints: 10 });
    assert.equal(offer.status, 201);
    for (const res of [
        offer,
        await request(app).get('/api/requests/my-requests').set(bearer(buyer)),
        await request(app).get(`/api/requests/${offer.body._id}`).set(bearer(buyer)),
    ]) {
        assert.ok(!JSON.stringify(res.body).includes('TEST-CODE-1'));
    }
});

test('accepting an exchange swaps ownership exactly once', async () => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer')];
    const reward = await makeReward(seller);
    const offer = await request(app).post(`/api/requests/${reward._id}`).set(bearer(buyer)).send({ offeredPoints: 30 });
    const accept = () => request(app).patch(`/api/requests/${offer.body._id}/respond`).set(bearer(seller)).send({ response: 'accepted' });

    const results = await Promise.all([accept(), accept()]);

    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(await points(buyer), 70);
    assert.equal(await points(seller), 130);
    assert.equal(String((await Reward.findById(reward._id)).owner), String(buyer._id));
});

test('negative offers and edits to a reward on offer are refused', async () => {
    const [seller, buyer] = [await makeUser('seller'), await makeUser('buyer')];
    const reward = await makeReward(seller);
    const negative = await request(app).post(`/api/requests/${reward._id}`).set(bearer(buyer)).send({ offeredPoints: -5 });
    assert.equal(negative.status, 400);

    await request(app).post(`/api/requests/${reward._id}`).set(bearer(buyer)).send({ offeredPoints: 5 });

    assert.equal((await request(app).put(`/api/rewards/${reward._id}`).set(bearer(seller)).send({ code: 'SWAPPED' })).status, 409);
    assert.equal((await request(app).delete(`/api/rewards/${reward._id}`).set(bearer(seller))).status, 409);
});

test('parallel daily check-ins pay out once', async () => {
    const user = await makeUser('daily');

    const results = await Promise.all(Array.from({ length: 5 }, () => request(app).post('/api/auth/checkin').set(bearer(user))));

    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(await points(user), 150);
});
