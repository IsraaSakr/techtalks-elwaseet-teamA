import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FullPageLoader } from './shared/LoadingSpinner';
import { ROUTES, getDashboard } from '../lib/constants';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, loading, user, hasRole } = useAuth();

    if (loading) {
        return <FullPageLoader />;
    }

    if (!isAuthenticated) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    // Check if user has required role
    if (allowedRoles.length > 0) {
        const hasPermission = allowedRoles.some(role => hasRole(role));

        if (!hasPermission) {
            return <Navigate to={getDashboard(user)} replace />;
        }
    }

    return children;
};
