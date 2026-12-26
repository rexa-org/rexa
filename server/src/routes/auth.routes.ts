import express from 'express';
import { register, login, getProfile, updateProfile, verifyOtp, resendOtp, dailyCheckIn } from '../controllers/authController';
import { auth } from '../middleware/auth';
import { authAttemptLimiter } from '../middleware/rateLimiter';

const router = express.Router();

// Add this temporary debug route
router.get('/test', (req, res) => {
    res.json({ message: 'Auth router is working' });
});

// Public routes
router.post('/register', authAttemptLimiter, register);
router.post('/login', authAttemptLimiter, login);
router.post('/verify-otp', authAttemptLimiter, verifyOtp);
router.post('/resend-otp', authAttemptLimiter, resendOtp);

// Protected routes
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.post('/checkin', auth, dailyCheckIn);

export default router; 