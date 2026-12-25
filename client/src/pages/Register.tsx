import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { toast } from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiArrowRight } from 'react-icons/fi';
import { CONFIG } from '../config/config';
import { useAuth } from '../context/AuthContext';

export const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!CONFIG.DEMO_MODE) {
            toast.error('Public registration is closed. Join the waitlist on the home page.');
            return;
        }

        if (!formData.name.trim() || !formData.email.trim() || formData.password.length < 8) {
            toast.error('Enter your name, email, and a password of at least 8 characters.');
            return;
        }

        setLoading(true);
        try {
            await authApi.register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });
            await login(formData.email.trim(), formData.password);
            toast.success('Account created.');
            navigate('/marketplace');
        } catch (error: unknown) {
            const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
                || 'Could not create the account.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-2xl border border-[#d6e8f5] dark:border-gray-700 shadow-sm">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-semibold tracking-tight text-[#00274d] dark:text-white">
                        Create an account
                    </h1>
                    <p className="mt-2 text-sm text-[#2e5a7a] dark:text-gray-400">
                        {CONFIG.DEMO_MODE
                            ? 'Demo accounts stay in this browser and are not sent to a server.'
                            : 'Public registration is closed during the private beta. Join the waitlist to be notified.'}
                    </p>
                </div>

                {CONFIG.DEMO_MODE ? (
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <label className="relative block">
                            <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7aa3be]" />
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                disabled={loading}
                                className="w-full pl-11 pr-4 py-3 text-sm bg-[#f5f8fc] dark:bg-gray-900 border border-[#d6e8f5] dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00b9f1]"
                                placeholder="Full name"
                            />
                        </label>
                        <label className="relative block">
                            <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7aa3be]" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                disabled={loading}
                                className="w-full pl-11 pr-4 py-3 text-sm bg-[#f5f8fc] dark:bg-gray-900 border border-[#d6e8f5] dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00b9f1]"
                                placeholder="Email address"
                            />
                        </label>
                        <label className="relative block">
                            <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7aa3be]" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                disabled={loading}
                                className="w-full pl-11 pr-4 py-3 text-sm bg-[#f5f8fc] dark:bg-gray-900 border border-[#d6e8f5] dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00b9f1]"
                                placeholder="Password, at least 8 characters"
                            />
                        </label>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-white bg-[#00274d] rounded-full disabled:opacity-50"
                        >
                            {loading ? 'Creating account…' : 'Create account'}
                            <FiArrowRight className="w-4 h-4" />
                        </button>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <Link
                            to="/#waitlist"
                            className="w-full flex items-center justify-center py-3 px-4 text-sm font-medium text-white bg-[#00274d] rounded-full"
                        >
                            Join the waitlist
                        </Link>
                    </div>
                )}

                <p className="mt-6 text-center text-sm text-[#2e5a7a] dark:text-gray-400">
                    Already have an account?{' '}
                    <Link to="/signin" className="font-medium text-[#0090c4] hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};
