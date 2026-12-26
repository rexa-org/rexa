import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// Interface for User document
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    points: number;
    redeemedRewards: number;
    isVerified: boolean;
    role: 'user' | 'admin';
    trustScore: number;
    ratingsCount: number;
    ratingsSum: number;
    lifetimeEarned: number;
    lifetimeSpent: number;
    lastCheckIn?: Date;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

// User Schema
const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        index: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    points: {
        type: Number,
        default: 100
    },
    redeemedRewards: {
        type: Number,
        default: 0
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    trustScore: {
        type: Number,
        default: 100,
        min: 0,
        max: 100
    },
    ratingsCount: {
        type: Number,
        default: 0
    },
    ratingsSum: {
        type: Number,
        default: 0
    },
    lifetimeEarned: {
        type: Number,
        default: 100
    },
    lifetimeSpent: {
        type: Number,
        default: 0
    },
    lastCheckIn: {
        type: Date
    }
}, {
    timestamps: true
});

// Drop the old username index if it exists
userSchema.pre('save', async function() {
    try {
        await mongoose.connection.collection('users').dropIndex('username_1');
    } catch (error) {
        // Index might not exist, continue
    }
});

// Hash password before saving
userSchema.pre('save', async function() {
    if (!this.isModified('password')) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Password comparison failed');
    }
};

// Create and export the model
export const User = mongoose.model<IUser>('User', userSchema);