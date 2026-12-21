import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Briefcase, DollarSign, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { adminAPI } from '../../lib/api';
import { errorText, formatCurrency } from '../../lib/utils';
import { ROUTES } from '../../lib/constants';

const Stat = ({ icon, label, value, note, to }) => {
    const Icon = icon;
    const card = (
        <Card className={to ? 'h-full hover:shadow-md transition-shadow' : 'h-full'}>
            <CardContent className="p-5">
                <div className="flex justify-between text-gray-500">
                    <p className="text-sm">{label}</p>
                    <Icon className="w-5 h-5" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{note}</p>
            </CardContent>
        </Card>
    );
    return to ? <Link to={to}>{card}</Link> : card;
};

export const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        adminAPI.getStats().then(setStats, err => setError(errorText(err)));
    }, []);

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!stats) return <LoadingSpinner />;

    const categories = Object.entries(stats.jobsByCategory)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Stat icon={Users} label="Users" value={stats.totalUsers} to={ROUTES.ADMIN_USERS}
                    note={`${stats.totalCustomers} customers, ${stats.totalProviders} providers (${stats.verifiedProviders} verified)`} />
                <Stat icon={Briefcase} label="Jobs" value={stats.totalJobs} to={ROUTES.ADMIN_JOBS}
                    note={`${stats.activeJobs} active, ${stats.completedJobs} completed`} />
                <Stat icon={AlertCircle} label="Open disputes" value={stats.pendingDisputes} to={ROUTES.ADMIN_DISPUTES}
                    note={`${stats.resolvedDisputes} resolved`} />
                <Stat icon={DollarSign} label="Platform earnings" value={formatCurrency(stats.platformEarnings)}
                    note={`From ${formatCurrency(stats.totalRevenue)} in payments`} />
            </div>

            <Card>
                <CardHeader><CardTitle>Jobs by category</CardTitle></CardHeader>
                <CardContent>
                    {categories.length === 0 && <p className="text-sm text-gray-500">No jobs posted yet</p>}
                    <ul className="divide-y">
                        {categories.map(([name, count]) => (
                            <li key={name} className="flex justify-between py-2"><span>{name}</span><span className="font-medium">{count}</span></li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
};
