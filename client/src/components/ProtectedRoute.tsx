import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <div className="h-10 w-10 rounded-full border-2 border-[#00274d]/20 border-t-[#00274d] animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) {
        const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
        return <Navigate to={`/signin?redirect=${redirect}`} replace />;
    }

    return <>{children}</>;
};
