import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
    loadDemoState,
    newId,
    saveDemoState,
    type DemoRequest,
    type DemoReward,
    type DemoState,
    type DemoTransaction,
    type DemoUser,
} from './demoStore';

class DemoHttpError extends Error {
    response: { status: number; data: { message: string } };
    isAxiosError = true;

    constructor(status: number, message: string) {
        super(message);
        this.response = { status, data: { message } };
    }
}

const fail = (status: number, message: string): never => {
    throw new DemoHttpError(status, message);
};

const publicUser = (user: DemoUser) => {
    const { password: _password, ...rest } = user;
    return rest;
};

const ownerSummary = (state: DemoState, userId: string) => {
    const user = state.users.find((item) => item._id === userId);
    if (!user) return { _id: userId, name: 'Unknown', email: '' };
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        trustScore: user.trustScore,
        role: user.role,
    };
};

const categorySummary = (state: DemoState, categoryId?: string) => {
    if (!categoryId) return undefined;
    return state.categories.find((item) => item._id === categoryId);
};

const populateReward = (state: DemoState, reward: DemoReward, viewerId?: string) => {
    const owner = ownerSummary(state, reward.owner);
    const viewer = viewerId ? state.users.find((item) => item._id === viewerId) : undefined;
    const canSeeCode =
        viewerId === reward.owner ||
        viewerId === reward.redeemedBy ||
        viewer?.role === 'admin';

    return {
        ...reward,
        owner,
        category: categorySummary(state, reward.category),
        code: canSeeCode ? reward.code : undefined,
    };
};

const populateRequest = (state: DemoState, request: DemoRequest) => {
    const reward = state.rewards.find((item) => item._id === request.reward);
    const offered = request.offeredReward
        ? state.rewards.find((item) => item._id === request.offeredReward)
        : undefined;
    return {
        ...request,
        reward: reward ? populateReward(state, reward, request.receiver) : undefined,
        offeredReward: offered ? populateReward(state, offered, request.sender) : undefined,
        sender: ownerSummary(state, request.sender),
        receiver: ownerSummary(state, request.receiver),
    };
};

const populateTransaction = (state: DemoState, tx: DemoTransaction) => ({
    ...tx,
    fromUser: tx.fromUser ? ownerSummary(state, tx.fromUser) : undefined,
    toUser: tx.toUser ? ownerSummary(state, tx.toUser) : undefined,
    reward: tx.reward
        ? (() => {
            const reward = state.rewards.find((item) => item._id === tx.reward);
            return reward
                ? { _id: reward._id, title: reward.title, points: reward.points, description: reward.description, code: reward.code }
                : undefined;
        })()
        : undefined,
});

const parseBody = (data: unknown): Record<string, unknown> => {
    if (!data) return {};
    if (typeof data === 'string') {
        try {
            return JSON.parse(data) as Record<string, unknown>;
        } catch {
            return {};
        }
    }
    if (typeof data === 'object') return data as Record<string, unknown>;
    return {};
};

const requestPath = (config: InternalAxiosRequestConfig) => {
    const raw = config.url || '';
    const withoutQuery = raw.split('?')[0];
    if (withoutQuery.startsWith('http')) {
        return new URL(withoutQuery).pathname.replace(/^\/api/, '') || '/';
    }
    const base = (config.baseURL || '').replace(/\/+$/, '');
    const joined = `${base}/${withoutQuery.replace(/^\/+/, '')}`.replace(/\/+$/, '') || '/';
    try {
        if (joined.startsWith('http')) {
            return new URL(joined).pathname.replace(/^\/api/, '') || '/';
        }
    } catch {
        // Relative URLs are handled below.
    }
    return joined.replace(/^\/api/, '') || '/';
};

const queryParams = (config: InternalAxiosRequestConfig) => {
    const params = (config.params || {}) as Record<string, string | number | undefined>;
    const search = (config.url || '').includes('?') ? new URLSearchParams((config.url || '').split('?')[1]) : null;
    const read = (key: string) => {
        const fromParams = params[key];
        if (fromParams !== undefined && fromParams !== '') return String(fromParams);
        return search?.get(key) || '';
    };
    return { read };
};

const authUser = (state: DemoState, config: InternalAxiosRequestConfig) => {
    const header = String(config.headers?.Authorization || config.headers?.authorization || '');
    const token = header.replace(/^Bearer\s+/i, '') || localStorage.getItem('token') || '';
    if (!token.startsWith('demo.')) return null;
    const userId = token.slice(5);
    return state.users.find((item) => item._id === userId) || null;
};

const requireUser = (state: DemoState, config: InternalAxiosRequestConfig) => {
    const user = authUser(state, config);
    if (!user) fail(401, 'Sign in to continue.');
    return user!;
};

const handle = (config: InternalAxiosRequestConfig) => {
    const state = loadDemoState();
    const method = (config.method || 'get').toLowerCase();
    const path = requestPath(config).replace(/\/+$/, '') || '/';
    const body = parseBody(config.data);
    const { read } = queryParams(config);

    if (method === 'post' && path === '/auth/login') {
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const user = state.users.find((item) => item.email === email);
        if (!user || user.password !== password) fail(401, 'Email or password is incorrect.');
        return { token: `demo.${user!._id}`, user: publicUser(user!) };
    }

    if (method === 'post' && path === '/auth/register') {
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!name || !email || !password) fail(400, 'Enter your name, email, and password.');
        if (state.users.some((item) => item.email === email)) fail(400, 'That email is already registered.');
        const user: DemoUser = {
            _id: newId('user'),
            name,
            email,
            password,
            points: 100,
            role: 'user',
            trustScore: 100,
            ratingsCount: 0,
            ratingsSum: 0,
            lifetimeEarned: 100,
            lifetimeSpent: 0,
            redeemedRewards: 0,
            isVerified: true,
            createdAt: new Date().toISOString(),
        };
        state.users.push(user);
        state.transactions.unshift({
            _id: newId('tx'),
            toUser: user._id,
            points: 100,
            type: 'signup_bonus',
            createdAt: new Date().toISOString(),
        });
        saveDemoState(state);
        return { message: 'Account created.', userId: user._id, token: `demo.${user._id}` };
    }

    if (method === 'post' && path === '/auth/verify-otp') {
        return { message: 'Email verified.', success: true };
    }

    if (method === 'post' && path === '/auth/resend-otp') {
        return { message: 'A new code is not needed in demo mode.' };
    }

    if (method === 'get' && path === '/auth/profile') {
        const user = requireUser(state, config);
        return publicUser(user);
    }

    if (method === 'put' && path === '/auth/profile') {
        const user = requireUser(state, config);
        const name = String(body.name || user.name).trim();
        const email = String(body.email || user.email).trim().toLowerCase();
        if (state.users.some((item) => item.email === email && item._id !== user._id)) {
            fail(400, 'That email is already in use.');
        }
        user.name = name;
        user.email = email;
        saveDemoState(state);
        return publicUser(user);
    }

    if (method === 'post' && path === '/auth/checkin') {
        const user = requireUser(state, config);
        if (user.lastCheckIn && Date.now() - new Date(user.lastCheckIn).getTime() < 24 * 60 * 60 * 1000) {
            fail(400, 'You already claimed today’s points.');
        }
        user.points += 50;
        user.lifetimeEarned += 50;
        user.lastCheckIn = new Date().toISOString();
        state.transactions.unshift({
            _id: newId('tx'),
            toUser: user._id,
            points: 50,
            type: 'checkin',
            createdAt: user.lastCheckIn,
        });
        saveDemoState(state);
        return { message: 'Daily points added.', points: user.points };
    }

    if (method === 'get' && path === '/categories') {
        return state.categories;
    }

    if (method === 'get' && path === '/rewards') {
        const search = read('search').toLowerCase();
        const category = read('category');
        const minPoints = read('minPoints');
        const maxPoints = read('maxPoints');
        const sort = read('sort') || 'recent';
        let rewards = state.rewards.filter((item) => item.isActive && item.status === 'available');
        if (search) {
            rewards = rewards.filter((item) =>
                item.title.toLowerCase().includes(search) || item.description.toLowerCase().includes(search)
            );
        }
        if (category) rewards = rewards.filter((item) => item.category === category);
        if (minPoints) rewards = rewards.filter((item) => item.points >= Number(minPoints));
        if (maxPoints) rewards = rewards.filter((item) => item.points <= Number(maxPoints));
        rewards = [...rewards].sort((a, b) => {
            if (sort === 'points_asc') return a.points - b.points;
            if (sort === 'points_desc') return b.points - a.points;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        const viewer = authUser(state, config);
        return rewards.map((item) => populateReward(state, item, viewer?._id));
    }

    if (method === 'get' && path === '/rewards/user/my-rewards') {
        const user = requireUser(state, config);
        const rewards = state.rewards
            .filter((item) => item.owner === user._id)
            .map((item) => populateReward(state, item, user._id));
        return { data: rewards, message: 'Rewards retrieved successfully' };
    }

    const rewardMatch = path.match(/^\/rewards\/([^/]+)$/);
    if (rewardMatch && method === 'get') {
        const reward = state.rewards.find((item) => item._id === rewardMatch[1]);
        if (!reward) fail(404, 'Reward not found.');
        const viewer = authUser(state, config);
        return populateReward(state, reward!, viewer?._id);
    }

    if (method === 'post' && path === '/rewards') {
        const user = requireUser(state, config);
        const title = String(body.title || '').trim();
        const description = String(body.description || '').trim();
        const points = Number(body.points);
        const code = String(body.code || '').trim();
        if (!title || !description || !code || !Number.isFinite(points) || points <= 0) {
            fail(400, 'Add a title, description, code, and point value.');
        }
        const imageUrls = Array.isArray(body.imageUrls) ? body.imageUrls : [];
        const reward: DemoReward = {
            _id: newId('rw'),
            title,
            description,
            points,
            code,
            owner: user._id,
            status: 'available',
            category: body.category ? String(body.category) : undefined,
            expiryDate: body.expiryDate ? String(body.expiryDate) : undefined,
            image_url: String(imageUrls[0] || body.image_url || ''),
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        state.rewards.unshift(reward);
        saveDemoState(state);
        return populateReward(state, reward, user._id);
    }

    if (rewardMatch && method === 'put') {
        const user = requireUser(state, config);
        const reward = state.rewards.find((item) => item._id === rewardMatch[1]);
        if (!reward) fail(404, 'Reward not found.');
        if (reward!.owner !== user._id && user.role !== 'admin') fail(403, 'You can only edit your own listings.');
        reward!.title = String(body.title || reward!.title);
        reward!.description = String(body.description || reward!.description);
        reward!.points = body.points !== undefined ? Number(body.points) : reward!.points;
        reward!.code = body.code ? String(body.code) : reward!.code;
        reward!.expiryDate = body.expiryDate ? String(body.expiryDate) : reward!.expiryDate;
        reward!.category = body.category ? String(body.category) : reward!.category;
        reward!.updatedAt = new Date().toISOString();
        saveDemoState(state);
        return populateReward(state, reward!, user._id);
    }

    if (rewardMatch && method === 'delete') {
        const user = requireUser(state, config);
        const index = state.rewards.findIndex((item) => item._id === rewardMatch[1]);
        if (index < 0) fail(404, 'Reward not found.');
        const reward = state.rewards[index];
        if (reward.owner !== user._id && user.role !== 'admin') fail(403, 'You can only delete your own listings.');
        state.rewards.splice(index, 1);
        saveDemoState(state);
        return { message: 'Reward deleted.' };
    }

    const redeemMatch = path.match(/^\/transactions\/redeem\/([^/]+)$/);
    if (redeemMatch && method === 'post') {
        const user = requireUser(state, config);
        const reward = state.rewards.find((item) => item._id === redeemMatch[1]);
        if (!reward) fail(404, 'Reward not found.');
        if (reward!.owner === user._id) fail(400, 'You cannot redeem your own listing.');
        if (reward!.status !== 'available' || !reward!.isActive) fail(409, 'This reward is no longer available.');
        if (user.points < reward!.points) fail(400, 'You do not have enough points.');
        const owner = state.users.find((item) => item._id === reward!.owner);
        user.points -= reward!.points;
        user.lifetimeSpent += reward!.points;
        user.redeemedRewards += 1;
        if (owner) {
            owner.points += reward!.points;
            owner.lifetimeEarned += reward!.points;
        }
        reward!.status = 'redeemed';
        reward!.isActive = false;
        reward!.redeemedBy = user._id;
        const transaction: DemoTransaction = {
            _id: newId('tx'),
            fromUser: user._id,
            toUser: reward!.owner,
            points: reward!.points,
            reward: reward!._id,
            type: 'redemption',
            createdAt: new Date().toISOString(),
        };
        state.transactions.unshift(transaction);
        saveDemoState(state);
        return {
            message: 'Reward redeemed successfully',
            transaction,
            updatedRedeemingUser: publicUser(user),
            updatedOwnerUser: owner ? publicUser(owner) : undefined,
            updatedReward: populateReward(state, reward!, user._id),
        };
    }

    if (method === 'get' && path === '/transactions/history') {
        const user = requireUser(state, config);
        return state.transactions
            .filter((item) => item.fromUser === user._id || item.toUser === user._id)
            .map((item) => populateTransaction(state, item));
    }

    const createRequestMatch = path.match(/^\/requests\/([^/]+)$/);
    if (createRequestMatch && method === 'post') {
        const user = requireUser(state, config);
        const reward = state.rewards.find((item) => item._id === createRequestMatch[1]);
        if (!reward) fail(404, 'Reward not found.');
        if (reward!.owner === user._id) fail(400, 'You cannot request your own listing.');
        if (reward!.status !== 'available') fail(400, 'This reward is not available for exchange.');
        const offeredRewardId = body.offeredRewardId ? String(body.offeredRewardId) : undefined;
        if (offeredRewardId) {
            const offered = state.rewards.find((item) => item._id === offeredRewardId);
            if (!offered || offered.owner !== user._id) fail(400, 'Choose one of your available listings to offer.');
        }
        const offeredPoints = Number(body.offeredPoints) || 0;
        if (offeredPoints > user.points) fail(400, 'You do not have enough points for that offer.');
        const existing = state.requests.find((item) => item.reward === reward!._id && item.sender === user._id && item.status === 'pending');
        if (existing) fail(400, 'You already have a pending offer on this listing.');
        const request: DemoRequest = {
            _id: newId('req'),
            reward: reward!._id,
            sender: user._id,
            receiver: reward!.owner,
            offeredReward: offeredRewardId,
            offeredPoints: offeredPoints || undefined,
            message: body.message ? String(body.message) : undefined,
            status: 'pending',
            createdAt: new Date().toISOString(),
        };
        state.requests.unshift(request);
        saveDemoState(state);
        return populateRequest(state, request);
    }

    if (method === 'get' && path === '/requests/my-requests') {
        const user = requireUser(state, config);
        return {
            sent: state.requests.filter((item) => item.sender === user._id).map((item) => populateRequest(state, item)),
            received: state.requests.filter((item) => item.receiver === user._id).map((item) => populateRequest(state, item)),
        };
    }

    const respondMatch = path.match(/^\/requests\/([^/]+)\/respond$/);
    if (respondMatch && method === 'patch') {
        const user = requireUser(state, config);
        const request = state.requests.find((item) => item._id === respondMatch[1]);
        if (!request || request.receiver !== user._id) fail(404, 'Request not found.');
        const response = String(body.response || '');
        if (response !== 'accepted' && response !== 'rejected') fail(400, 'Choose accept or reject.');
        request!.status = response as DemoRequest['status'];
        const reward = state.rewards.find((item) => item._id === request!.reward);
        if (response === 'accepted' && reward) {
            const sender = state.users.find((item) => item._id === request!.sender);
            const offered = request!.offeredReward
                ? state.rewards.find((item) => item._id === request!.offeredReward)
                : undefined;
            if (request!.offeredPoints && sender) {
                if (sender.points < request!.offeredPoints) fail(400, 'The sender no longer has enough points.');
                sender.points -= request!.offeredPoints;
                user.points += request!.offeredPoints;
            }
            reward.owner = request!.sender;
            reward.status = 'available';
            if (offered) {
                offered.owner = user._id;
                offered.status = 'available';
            }
            state.transactions.unshift({
                _id: newId('tx'),
                fromUser: request!.sender,
                toUser: user._id,
                points: request!.offeredPoints || reward.points,
                reward: reward._id,
                type: 'exchange',
                createdAt: new Date().toISOString(),
            });
            state.requests
                .filter((item) => item.reward === reward._id && item._id !== request!._id && item.status === 'pending')
                .forEach((item) => {
                    item.status = 'rejected';
                });
        }
        saveDemoState(state);
        return populateRequest(state, request!);
    }

    if (method === 'post' && path === '/waitlist/join') {
        const email = String(body.email || '').trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Enter a valid email address.');
        if (state.waitlist.includes(email)) {
            return { message: 'You are already on the waitlist.', alreadyExists: true };
        }
        state.waitlist.push(email);
        saveDemoState(state);
        return { message: 'You are on the waitlist. We will write when a place opens.' };
    }

    if (path.startsWith('/admin')) {
        const user = requireUser(state, config);
        if (user.role !== 'admin') fail(403, 'Admin access is required.');

        if (method === 'get' && path === '/admin/users') {
            return state.users.map(publicUser);
        }
        if (method === 'get' && path === '/admin/rewards') {
            return state.rewards.map((item) => populateReward(state, item, user._id));
        }
        if (method === 'get' && path === '/admin/transactions') {
            return state.transactions.map((item) => populateTransaction(state, item));
        }
        const pointsMatch = path.match(/^\/admin\/users\/([^/]+)\/points$/);
        if (pointsMatch && method === 'post') {
            const target = state.users.find((item) => item._id === pointsMatch[1]);
            if (!target) fail(404, 'User not found.');
            const points = Number(body.points);
            if (!Number.isFinite(points) || points === 0) fail(400, 'Enter a non-zero point adjustment.');
            target!.points += points;
            if (points > 0) target!.lifetimeEarned += points;
            else target!.lifetimeSpent += Math.abs(points);
            state.transactions.unshift({
                _id: newId('tx'),
                toUser: points > 0 ? target!._id : undefined,
                fromUser: points < 0 ? target!._id : undefined,
                points: Math.abs(points),
                type: 'admin_adjustment',
                createdAt: new Date().toISOString(),
            });
            saveDemoState(state);
            return publicUser(target!);
        }
        const deleteMatch = path.match(/^\/admin\/rewards\/([^/]+)$/);
        if (deleteMatch && method === 'delete') {
            const index = state.rewards.findIndex((item) => item._id === deleteMatch[1]);
            if (index < 0) fail(404, 'Reward not found.');
            state.rewards.splice(index, 1);
            saveDemoState(state);
            return { message: 'Reward deleted.' };
        }
    }

    fail(404, 'This demo endpoint is not available.');
};

export const demoAdapter: AxiosAdapter = async (config) => {
    await new Promise((resolve) => setTimeout(resolve, 180));
    const data = handle(config);
    const response: AxiosResponse = {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
    };
    return response;
};
