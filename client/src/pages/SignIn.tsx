import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { CONFIG } from '../config/config';
import { DEMO_ACCOUNTS } from '../services/demoStore';

export const SignIn = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLoginSuccess = () => {
        const params = new URLSearchParams(location.search);
        const redirectTo = params.get('redirect');

        if (redirectTo &&
            redirectTo !== '/signin' &&
            redirectTo !== '/register' &&
            !redirectTo.includes('redirect=')) {
            navigate(redirectTo);
        } else {
            navigate('/marketplace');
        }
        toast.success('Signed in.');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            toast.error('Enter your email and password.');
            return;
        }

        setIsLoading(true);
        try {
            await login(email.trim(), password);
            handleLoginSuccess();
        } catch (error: unknown) {
            const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
                || 'Could not sign in. Check your details and try again.';
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDemoLogin = async (role: 'user' | 'admin') => {
        setIsLoading(true);
        const account = DEMO_ACCOUNTS[role];

        try {
            await login(account.email, account.password);
            handleLoginSuccess();
        } catch (error: unknown) {
            const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
                || 'Demo sign-in failed. Try again, or use a live account if this site is connected to an API.';
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-2xl border border-[#d6e8f5] dark:border-gray-700 shadow-sm">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-semibold tracking-tight text-[#00274d] dark:text-white">
                        Sign in
                    </h1>
                    <p className="mt-2 text-sm text-[#2e5a7a] dark:text-gray-400">
                        Use your reXa account to list, swap, and redeem rewards.
                    </p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <label className="block">
                        <span className="sr-only">Email</span>
                        <span className="relative block">
                            <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7aa3be]" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                                className="w-full pl-11 pr-4 py-3 text-sm bg-[#f5f8fc] dark:bg-gray-900 border border-[#d6e8f5] dark:border-gray-700 text-[#00274d] dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00b9f1]"
                                placeholder="Email address"
                            />
                        </span>
                    </label>

                    <label className="block">
                        <span className="sr-only">Password</span>
                        <span className="relative block">
                            <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7aa3be]" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                                className="w-full pl-11 pr-4 py-3 text-sm bg-[#f5f8fc] dark:bg-gray-900 border border-[#d6e8f5] dark:border-gray-700 text-[#00274d] dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00b9f1]"
                                placeholder="Password"
                            />
                        </span>
                    </label>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-white bg-[#00274d] hover:opacity-90 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Signing in…' : 'Sign in'}
                        <FiArrowRight className="w-4 h-4" />
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-[#d6e8f5] dark:border-gray-700 space-y-3">
                    <p className="text-center text-xs text-[#7aa3be]">
                        {CONFIG.DEMO_MODE ? 'Demo accounts' : 'Demo accounts, if they exist on this API'}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => handleDemoLogin('user')}
                            disabled={isLoading}
                            className="py-2.5 px-3 rounded-xl border border-[#d6e8f5] dark:border-gray-700 text-sm text-[#00274d] dark:text-gray-200 hover:bg-[#f5f8fc]"
                        >
                            Demo user
                        </button>
                        <button
                            type="button"
                            onClick={() => handleDemoLogin('admin')}
                            disabled={isLoading}
                            className="py-2.5 px-3 rounded-xl border border-[#d6e8f5] dark:border-gray-700 text-sm text-[#00274d] dark:text-gray-200 hover:bg-[#f5f8fc]"
                        >
                            Demo admin
                        </button>
                    </div>
                </div>

                <p className="mt-6 text-center text-sm text-[#2e5a7a] dark:text-gray-400">
                    Need an account?{' '}
                    <Link to="/register" className="font-medium text-[#0090c4] hover:underline">
                        Create one
                    </Link>
                    {' '}or{' '}
                    <Link to="/#waitlist" className="font-medium text-[#0090c4] hover:underline">
                        join the waitlist
                    </Link>
                    .
                </p>
            </div>
        </div>
    );
};
