import app from './app';
import { CONFIG } from './config/config';
import { connectDb } from './db';

const PORT = CONFIG.PORT || 5000;

async function start() {
    await connectDb();
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Environment: ${CONFIG.NODE_ENV}`);
    });
}

if (!process.env.VERCEL) {
    start().catch((error) => {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    });
}

export default app;
