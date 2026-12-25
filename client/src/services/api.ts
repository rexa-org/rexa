import axios from 'axios';
import { CONFIG } from '../config/config';
import { demoAdapter } from './demoApi';

export const api = axios.create({
    baseURL: CONFIG.DEMO_MODE ? '/api' : CONFIG.API_URL,
    withCredentials: !CONFIG.DEMO_MODE,
    adapter: CONFIG.DEMO_MODE ? demoAdapter : undefined,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const authApi = {
    signin: (credentials: { email: string; password: string }) =>
        api.post('/auth/login', credentials),
    register: (userData: { name: string; email: string; password: string }) =>
        api.post('/auth/register', userData),
    verifyOtp: (data: { userId: string; otp: string }) =>
        api.post('/auth/verify-otp', data),
    resendOtp: (email: string) => api.post('/auth/resend-otp', { email }),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data: { name?: string; email?: string }) => api.put('/auth/profile', data),
    checkin: () => api.post('/auth/checkin'),
};

export const rewardApi = {
    getAll: (params?: Record<string, string | number>) => api.get('/rewards', { params }),
    getById: (id: string) => api.get(`/rewards/${id}`),
    create: (data: unknown) => api.post('/rewards', data),
    update: (id: string, data: unknown) => api.put(`/rewards/${id}`, data),
    delete: (id: string) => api.delete(`/rewards/${id}`),
    getMyRewards: () => api.get('/rewards/user/my-rewards'),
};

interface RedeemResponse {
    userPoints?: number;
    updatedRedeemingUser?: { points?: number };
}

export const transactionApi = {
    getHistory: () => api.get('/transactions/history'),
    redeemReward: (rewardId: string) => api.post<RedeemResponse>(`/transactions/redeem/${rewardId}`),
};

export const categoryApi = {
    getAll: () => api.get('/categories'),
    getRewardsByCategory: (slug: string) => api.get(`/categories/${slug}/rewards`),
    create: (data: unknown) => api.post('/categories', data),
};

export const requestApi = {
    create: (rewardId: string, data?: { offeredRewardId?: string; offeredPoints?: number; message?: string }) =>
        api.post(`/requests/${rewardId}`, data),
    getMyRequests: () => api.get('/requests/my-requests'),
    getById: (id: string) => api.get(`/requests/${id}`),
    respond: (id: string, response: string) => api.patch(`/requests/${id}/respond`, { response }),
};

export const adminApi = {
    getUsers: () => api.get('/admin/users'),
    getRewards: () => api.get('/admin/rewards'),
    getTransactions: () => api.get('/admin/transactions'),
    adjustPoints: (userId: string, points: number) => api.post(`/admin/users/${userId}/points`, { points }),
    deleteReward: (rewardId: string) => api.delete(`/admin/rewards/${rewardId}`),
};

export const waitlistApi = {
    join: (email: string) => api.post('/waitlist/join', { email }),
};
