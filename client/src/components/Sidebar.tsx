import { FiHome, FiGift, FiUser, FiLogOut, FiList, FiCreditCard, FiRefreshCw, FiSliders } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `p-2 sm:p-3 rounded-xl transition-colors ${
        isActive
            ? 'text-[#0090c4] bg-[#e0f6fe] dark:bg-cyan-500/10'
            : 'text-gray-500 hover:text-[#00274d] dark:text-gray-400'
    }`;

export const Sidebar = () => {
    const { isAuthenticated, logout, user } = useAuth();
    const isAdmin = user?.role === 'admin';

    if (!isAuthenticated) return null;

    const links = (
        <>
            <NavLink to="/marketplace" className={linkClass} title="Marketplace" aria-label="Marketplace">
                <FiHome className="w-5 h-5" />
            </NavLink>
            <NavLink to="/my-rewards" className={linkClass} title="My listings" aria-label="My listings">
                <FiGift className="w-5 h-5" />
            </NavLink>
            <NavLink to="/wallet" className={linkClass} title="Wallet" aria-label="Wallet">
                <FiCreditCard className="w-5 h-5" />
            </NavLink>
            <NavLink to="/exchange-requests" className={linkClass} title="Swaps" aria-label="Swaps">
                <FiRefreshCw className="w-5 h-5" />
            </NavLink>
            <NavLink to="/transactions" className={linkClass} title="Transactions" aria-label="Transactions">
                <FiList className="w-5 h-5" />
            </NavLink>
            <NavLink to="/profile" className={linkClass} title="Profile" aria-label="Profile">
                <FiUser className="w-5 h-5" />
            </NavLink>
            {isAdmin && (
                <NavLink to="/admin" className={linkClass} title="Admin" aria-label="Admin">
                    <FiSliders className="w-5 h-5" />
                </NavLink>
            )}
        </>
    );

    return (
        <>
            <aside
                className="hidden sm:flex fixed left-0 w-16 lg:w-20 flex-col items-center py-6 bg-white dark:bg-gray-800 border-r border-[#d6e8f5] dark:border-gray-700 z-40 gap-3"
                style={{ top: 'calc(4rem + var(--demo-offset, 0px))', height: 'calc(100vh - 4rem - var(--demo-offset, 0px))' }}
            >
                {links}
                <button
                    onClick={() => {
                        logout();
                        window.location.assign('/marketplace');
                    }}
                    className="p-3 rounded-xl mt-auto text-gray-500 hover:text-red-500"
                    title="Sign out"
                    aria-label="Sign out"
                >
                    <FiLogOut className="w-5 h-5" />
                </button>
            </aside>
            <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-[#d6e8f5] dark:border-gray-700 px-2 py-2 flex items-center justify-around">
                {links}
            </nav>
        </>
    );
};
