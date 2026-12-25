import { useNavigate } from 'react-router-dom';
import { FiGift } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

interface EmptyStateProps {
    title?: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export const EmptyState = ({
    title = 'No listings match this view',
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    return (
        <div className="text-center py-12 px-4">
            <FiGift className="mx-auto h-12 w-12 text-[#00b9f1]" />
            <h3 className="mt-4 text-lg font-semibold text-[#00274d] dark:text-white">
                {title}
            </h3>
            <p className="mt-2 text-sm text-[#2e5a7a] dark:text-slate-400 max-w-md mx-auto">
                {description || (isAuthenticated
                    ? 'Try another search, or list a reward you will not use.'
                    : 'Sign in to list a reward, or try another search.')}
            </p>
            <div className="mt-6">
                <button
                    onClick={onAction || (() => navigate(isAuthenticated ? '/rewards/create' : '/signin'))}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00274d] text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                    {actionLabel || (isAuthenticated ? 'List a reward' : 'Sign in')}
                </button>
            </div>
        </div>
    );
};
