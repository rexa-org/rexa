import mongoose from 'mongoose';
import { CONFIG } from './config/config';

let connecting: Promise<typeof mongoose> | null = null;

export async function connectDb() {
    if (!CONFIG.MONGODB_URI) {
        throw new Error('MONGODB_URI is not set');
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if (!connecting) {
        connecting = mongoose.connect(CONFIG.MONGODB_URI).catch((error) => {
            connecting = null;
            throw error;
        });
    }

    return connecting;
}
