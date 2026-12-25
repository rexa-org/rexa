import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Logo = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Link to={isAuthenticated ? '/marketplace' : '/'} className="flex items-center gap-2">
            <span className="text-xl font-semibold tracking-tight text-[#00274d] dark:text-white">
                reXa
            </span>
            <span className="w-2 h-2 rounded-full bg-[#00b9f1]" />
        </Link>
    );
};
