import mongoose, { ClientSession } from 'mongoose';

/** Runs `work` in a MongoDB transaction and returns its value. The driver retries transient conflicts. */
export async function inTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
    const session = await mongoose.startSession();
    try {
        let result!: T;
        await session.withTransaction(async () => {
            result = await work(session);
        });
        return result;
    } finally {
        await session.endSession();
    }
}
