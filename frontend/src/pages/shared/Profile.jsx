import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { AccountForm } from '../../components/shared/AccountForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../lib/utils';
import { ROUTES } from '../../lib/constants';

export const Profile = () => {
    const { user, isProvider } = useAuth();

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{user.name}</h1>
                    <p className="text-gray-600 mt-1">
                        {isProvider() ? 'Customer and provider' : 'Customer'} · Joined {formatDate(user.createdAt)}
                    </p>
                </div>
                {isProvider() && (
                    <Link to={ROUTES.EDIT_PROFILE}>
                        <Button variant="outline">Edit my provider page</Button>
                    </Link>
                )}
            </div>
            <AccountForm />
        </div>
    );
};
