import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiClock, FiGift, FiCreditCard, FiRefreshCw } from 'react-icons/fi';
import { Menu } from '@headlessui/react';
import { Link } from 'react-router-dom';

export const UserMenu = () => {
    const { user, logout } = useAuth();

    return (
        <Menu as="div" className="relative">
            <Menu.Button className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <span className="text-slate-700 dark:text-slate-200">{user?.name}</span>
                <span className="text-sm text-[#0090c4] bg-[#e0f6fe] dark:bg-cyan-900/50 px-3 py-1.5 rounded-full">
                    {user?.points ?? 0} pts
                </span>
            </Menu.Button>

            <Menu.Items className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg py-1 z-50 border border-[#d6e8f5] dark:border-slate-700">
                <Menu.Item>
                    {({ active }) => (
                        <Link to="/wallet" className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex items-center gap-2 px-4 py-2 text-sm`}>
                            <FiCreditCard className="w-4 h-4" />
                            Wallet
                        </Link>
                    )}
                </Menu.Item>
                <Menu.Item>
                    {({ active }) => (
                        <Link to="/exchange-requests" className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex items-center gap-2 px-4 py-2 text-sm`}>
                            <FiRefreshCw className="w-4 h-4" />
                            Swaps
                        </Link>
                    )}
                </Menu.Item>
                <Menu.Item>
                    {({ active }) => (
                        <Link to="/profile" className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex items-center gap-2 px-4 py-2 text-sm`}>
                            <FiUser className="w-4 h-4" />
                            Profile
                        </Link>
                    )}
                </Menu.Item>
                <Menu.Item>
                    {({ active }) => (
                        <Link to="/transactions" className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex items-center gap-2 px-4 py-2 text-sm`}>
                            <FiClock className="w-4 h-4" />
                            Transactions
                        </Link>
                    )}
                </Menu.Item>
                <Menu.Item>
                    {({ active }) => (
                        <Link to="/my-rewards" className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex items-center gap-2 px-4 py-2 text-sm`}>
                            <FiGift className="w-4 h-4" />
                            My listings
                        </Link>
                    )}
                </Menu.Item>
                <Menu.Item>
                    {({ active }) => (
                        <button
                            type="button"
                            onClick={() => {
                                logout();
                                window.location.assign('/marketplace');
                            }}
                            className={`${active ? 'bg-slate-50 dark:bg-slate-700' : ''} flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600`}
                        >
                            <FiLogOut className="w-4 h-4" />
                            Sign out
                        </button>
                    )}
                </Menu.Item>
            </Menu.Items>
        </Menu>
    );
};
