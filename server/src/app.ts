import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import { CONFIG } from './config/config';
import { connectDb } from './db';
import authRoutes from './routes/auth.routes';
import rewardRoutes from './routes/rewardRoutes';
import categoryRoutes from './routes/category.routes';
import requestRoutes from './routes/requestRoutes';
import transactionRoutes from './routes/transaction.routes';
import adminRoutes from './routes/admin.routes';
import waitlistRoutes from './routes/waitlist.routes';

const app = express();

// Behind Vercel's proxy: use the real client IP for rate limiting
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(hpp());

const extraOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const vercelOrigin = process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [];
const allowedOrigins = [...CONFIG.CORS_ORIGIN, ...extraOrigins, ...vercelOrigin];

// CORS middleware configuration
const corsOptions = {
    origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
        // Allow requests with no origin (curl, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        console.log('Blocked origin:', origin);
        callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Origin',
        'Accept',
        'X-Requested-With',
        'Access-Control-Allow-Headers'
    ],
    exposedHeaders: ['Content-Range', 'X-Content-Range', 'Authorization']
};

// Apply CORS before any other middleware
app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

app.use(express.json());

app.use(async (req, res, next) => {
    if (req.path === '/' || req.path === '/api/health') {
        next();
        return;
    }

    try {
        await connectDb();
        next();
    } catch (error) {
        console.error('Database connection error:', error);
        res.status(503).json({
            message: 'The API is not connected to a database. Set MONGODB_URI and try again.',
        });
    }
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the reXa API',
        status: 'active',
        version: CONFIG.API_VERSION,
        environment: CONFIG.NODE_ENV
    });
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
    // Redemption needs multi-document transactions, which only a replica set or mongos provides
    let transactions: boolean | null = null;
    try {
        const { connection } = await connectDb();
        const hello = await connection.db!.admin().command({ hello: 1 });
        transactions = Boolean(hello.setName) || hello.msg === 'isdbgrid';
    } catch {
        transactions = null;
    }

    res.json({
        status: 'healthy',
        transactions,
        timestamp: new Date().toISOString()
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/waitlist', waitlistRoutes);

// Error handling middleware - place after routes
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Global error:', err);

    // Send CORS headers even for errors
    const origin = req.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
        res.header('Access-Control-Allow-Credentials', 'true');
    }

    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        code: err.code || 'SERVER_ERROR'
    });
});

export default app; 