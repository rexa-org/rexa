import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { UserMenu } from './UserMenu';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { DarkModeToggle } from './DarkModeToggle';

export const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky z-50 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border-b border-[#d6e8f5] dark:border-slate-800" style={{ top: 'var(--demo-offset, 0px)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Logo />

          <div className="hidden sm:flex items-center gap-4">
            <Link
              to="/marketplace"
              className="text-sm font-medium text-[#2e5a7a] hover:text-[#00274d] dark:text-slate-300"
            >
              Marketplace
            </Link>
            <DarkModeToggle />
            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <>
                <Link
                  to="/signin"
                  className="text-sm font-medium text-[#2e5a7a] hover:text-[#00274d] dark:text-slate-300"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#00274d] rounded-full"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <div className="sm:hidden flex items-center gap-2">
            <DarkModeToggle />
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-[#00274d] dark:text-gray-200"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="sm:hidden bg-white dark:bg-slate-900 border-b border-[#d6e8f5] px-4 py-4 space-y-3">
          <Link to="/marketplace" className="block text-center py-2.5 text-[#00274d] dark:text-slate-200 font-medium text-sm" onClick={() => setMenuOpen(false)}>
            Marketplace
          </Link>
          {isAuthenticated ? (
            <>
              <p className="text-center text-sm text-[#2e5a7a]">{user?.name} · {user?.points ?? 0} pts</p>
              <Link to="/wallet" className="block text-center py-2 text-sm" onClick={() => setMenuOpen(false)}>Wallet</Link>
              <Link to="/my-rewards" className="block text-center py-2 text-sm" onClick={() => setMenuOpen(false)}>My listings</Link>
              <Link to="/exchange-requests" className="block text-center py-2 text-sm" onClick={() => setMenuOpen(false)}>Swaps</Link>
              <Link to="/profile" className="block text-center py-2 text-sm" onClick={() => setMenuOpen(false)}>Profile</Link>
              <button
                type="button"
                className="block w-full text-center py-2.5 text-sm text-red-600"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                  window.location.assign('/marketplace');
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="block text-center py-2.5 text-sm font-medium" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/register" className="block text-white text-center py-2.5 rounded-xl bg-[#00274d] font-medium text-sm" onClick={() => setMenuOpen(false)}>
                Create account
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};
