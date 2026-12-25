export type DemoRole = 'user' | 'admin';
export type RewardStatus = 'available' | 'redeemed' | 'exchanged' | 'pending';
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';
export type TransactionType = 'redemption' | 'exchange' | 'checkin' | 'signup_bonus' | 'admin_adjustment';

export interface DemoUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    points: number;
    role: DemoRole;
    trustScore: number;
    ratingsCount: number;
    ratingsSum: number;
    lifetimeEarned: number;
    lifetimeSpent: number;
    redeemedRewards: number;
    isVerified: boolean;
    lastCheckIn?: string;
    createdAt: string;
}

export interface DemoCategory {
    _id: string;
    name: string;
    slug: string;
    icon: string;
}

export interface DemoReward {
    _id: string;
    title: string;
    description: string;
    points: number;
    code: string;
    owner: string;
    status: RewardStatus;
    category?: string;
    expiryDate?: string;
    image_url: string;
    isActive: boolean;
    redeemedBy?: string;
    createdAt: string;
    updatedAt: string;
}

export interface DemoRequest {
    _id: string;
    reward: string;
    sender: string;
    receiver: string;
    offeredReward?: string;
    offeredPoints?: number;
    message?: string;
    status: RequestStatus;
    createdAt: string;
}

export interface DemoTransaction {
    _id: string;
    fromUser?: string;
    toUser?: string;
    points: number;
    reward?: string;
    type: TransactionType;
    createdAt: string;
}

export interface DemoState {
    users: DemoUser[];
    categories: DemoCategory[];
    rewards: DemoReward[];
    requests: DemoRequest[];
    transactions: DemoTransaction[];
    waitlist: string[];
}

const STORAGE_KEY = 'rexa_demo_state_v1';

const daysFromNow = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
};

const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString();
};

export const DEMO_ACCOUNTS = {
    user: { email: 'jane@rexa.com', password: 'password123' },
    admin: { email: 'admin@rexa.com', password: 'password123' },
} as const;

const seedState = (): DemoState => {
    const categories: DemoCategory[] = [
        { _id: 'cat-shopping', name: 'Shopping', slug: 'shopping', icon: 'FiShoppingBag' },
        { _id: 'cat-streaming', name: 'Streaming', slug: 'streaming', icon: 'FiVideo' },
        { _id: 'cat-dining', name: 'Dining', slug: 'dining', icon: 'FiCoffee' },
        { _id: 'cat-travel', name: 'Travel', slug: 'travel', icon: 'FiCompass' },
        { _id: 'cat-gaming', name: 'Gaming', slug: 'gaming', icon: 'FiAward' },
        { _id: 'cat-wellness', name: 'Wellness', slug: 'wellness', icon: 'FiHeart' },
    ];

    const users: DemoUser[] = [
        {
            _id: 'user-admin',
            name: 'Asha Menon',
            email: 'admin@rexa.com',
            password: 'password123',
            points: 950,
            role: 'admin',
            trustScore: 100,
            ratingsCount: 18,
            ratingsSum: 90,
            lifetimeEarned: 1250,
            lifetimeSpent: 300,
            redeemedRewards: 2,
            isVerified: true,
            createdAt: daysAgo(90),
        },
        {
            _id: 'user-jane',
            name: 'Jane Kapoor',
            email: 'jane@rexa.com',
            password: 'password123',
            points: 520,
            role: 'user',
            trustScore: 98,
            ratingsCount: 12,
            ratingsSum: 58,
            lifetimeEarned: 720,
            lifetimeSpent: 200,
            redeemedRewards: 1,
            isVerified: true,
            createdAt: daysAgo(60),
        },
        {
            _id: 'user-bob',
            name: 'Rohit Shah',
            email: 'bob@rexa.com',
            password: 'password123',
            points: 380,
            role: 'user',
            trustScore: 94,
            ratingsCount: 8,
            ratingsSum: 38,
            lifetimeEarned: 780,
            lifetimeSpent: 400,
            redeemedRewards: 3,
            isVerified: true,
            createdAt: daysAgo(40),
        },
        {
            _id: 'user-alice',
            name: 'Alice Dsouza',
            email: 'alice@rexa.com',
            password: 'password123',
            points: 410,
            role: 'user',
            trustScore: 96,
            ratingsCount: 9,
            ratingsSum: 43,
            lifetimeEarned: 800,
            lifetimeSpent: 390,
            redeemedRewards: 2,
            isVerified: true,
            createdAt: daysAgo(30),
        },
    ];

    const rewards: DemoReward[] = [
        {
            _id: 'rw-amazon',
            title: 'Amazon ₹500 gift voucher',
            description: 'Unused Amazon.in voucher. Valid on most categories except gold and some marketplace sellers.',
            points: 480,
            code: 'AMZ-500-DEMO',
            owner: 'user-bob',
            status: 'available',
            category: 'cat-shopping',
            expiryDate: daysFromNow(18),
            image_url: 'https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(2),
            updatedAt: daysAgo(2),
        },
        {
            _id: 'rw-netflix',
            title: 'Netflix Premium, one month',
            description: 'One month of Netflix Premium. The listing owner will share the gift code after the swap or redemption.',
            points: 620,
            code: 'NFLX-1M-DEMO',
            owner: 'user-alice',
            status: 'available',
            category: 'cat-streaming',
            expiryDate: daysFromNow(26),
            image_url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8fed85?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(3),
            updatedAt: daysAgo(3),
        },
        {
            _id: 'rw-swiggy',
            title: 'Swiggy ₹300 off',
            description: '₹300 off a Swiggy order above ₹499. Single use, not valid on Instamart.',
            points: 260,
            code: 'SWIGGY300-DEMO',
            owner: 'user-alice',
            status: 'available',
            category: 'cat-dining',
            expiryDate: daysFromNow(9),
            image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(1),
            updatedAt: daysAgo(1),
        },
        {
            _id: 'rw-spotify',
            title: 'Spotify Premium, three months',
            description: 'Three months of Spotify Premium for a new or lapsed account. Code is unused.',
            points: 540,
            code: 'SPOTIFY3-DEMO',
            owner: 'user-bob',
            status: 'available',
            category: 'cat-streaming',
            expiryDate: daysFromNow(40),
            image_url: 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(4),
            updatedAt: daysAgo(4),
        },
        {
            _id: 'rw-uber',
            title: 'Uber ₹200 ride credit',
            description: '₹200 Uber credit for trips in India. Expires if unused this month.',
            points: 190,
            code: 'UBER200-DEMO',
            owner: 'user-admin',
            status: 'available',
            category: 'cat-travel',
            expiryDate: daysFromNow(12),
            image_url: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(5),
            updatedAt: daysAgo(5),
        },
        {
            _id: 'rw-starbucks',
            title: 'Starbucks ₹150 voucher',
            description: 'In-store Starbucks voucher. Can be used on beverages and food.',
            points: 140,
            code: 'SBUX150-DEMO',
            owner: 'user-jane',
            status: 'available',
            category: 'cat-dining',
            expiryDate: daysFromNow(21),
            image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(6),
            updatedAt: daysAgo(6),
        },
        {
            _id: 'rw-myntra',
            title: 'Myntra ₹400 off',
            description: '₹400 off apparel orders above ₹1,499. One redemption per account.',
            points: 350,
            code: 'MYNTRA400-DEMO',
            owner: 'user-jane',
            status: 'available',
            category: 'cat-shopping',
            expiryDate: daysFromNow(15),
            image_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(7),
            updatedAt: daysAgo(7),
        },
        {
            _id: 'rw-bookmyshow',
            title: 'BookMyShow movie voucher',
            description: 'One movie ticket voucher for BookMyShow, valid in most metro cities.',
            points: 220,
            code: 'BMS-MOVIE-DEMO',
            owner: 'user-bob',
            status: 'available',
            category: 'cat-streaming',
            expiryDate: daysFromNow(11),
            image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
            isActive: true,
            createdAt: daysAgo(8),
            updatedAt: daysAgo(8),
        },
    ];

    const transactions: DemoTransaction[] = [
        {
            _id: 'tx-jane-signup',
            toUser: 'user-jane',
            points: 100,
            type: 'signup_bonus',
            createdAt: daysAgo(60),
        },
        {
            _id: 'tx-jane-checkin',
            toUser: 'user-jane',
            points: 50,
            type: 'checkin',
            createdAt: daysAgo(1),
        },
    ];

    const requests: DemoRequest[] = [
        {
            _id: 'req-jane-amazon',
            reward: 'rw-amazon',
            sender: 'user-jane',
            receiver: 'user-bob',
            offeredReward: 'rw-myntra',
            message: 'Happy to swap the Myntra voucher for the Amazon one.',
            status: 'pending',
            createdAt: daysAgo(1),
        },
    ];

    return { users, categories, rewards, requests, transactions, waitlist: [] };
};

export const loadDemoState = (): DemoState => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return JSON.parse(raw) as DemoState;
        }
    } catch {
        // Fall through to a fresh seed if storage is unavailable or corrupt.
    }
    const seeded = seedState();
    saveDemoState(seeded);
    return seeded;
};

export const saveDemoState = (state: DemoState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const resetDemoState = () => {
    const seeded = seedState();
    saveDemoState(seeded);
    return seeded;
};

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
