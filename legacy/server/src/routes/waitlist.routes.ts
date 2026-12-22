import { Router } from 'express';
import Waitlist from '../models/waitlist.model';
import { waitlistLimiter } from '../middleware/rateLimiter';

const router = Router();

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

router.post('/join', waitlistLimiter, async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'Email is required' });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const existing = await Waitlist.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(200).json({
        message: 'You are already on the waitlist!',
        alreadyExists: true,
      });
    }

    await Waitlist.create({ email: cleanEmail });

    return res.status(201).json({ message: 'Successfully joined the waitlist!' });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code: number }).code === 11000
    ) {
      return res.status(200).json({
        message: 'You are already on the waitlist!',
        alreadyExists: true,
      });
    }
    next(error);
  }
});

export default router;
