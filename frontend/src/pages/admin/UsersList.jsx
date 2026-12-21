import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { adminAPI } from '../../lib/api';
import { errorText, formatDate } from '../../lib/utils';
import { USER_ROLES } from '../../lib/constants';

const FILTERS = {
    all: { label: 'All', match: () => true },
    customers: { label: 'Customers', match: u => u.accountType === USER_ROLES.CUSTOMER },
    providers: { label: 'Providers', match: u => u.accountType === USER_ROLES.HYBRID },
    unverified: { label: 'To verify', match: u => u.accountType === USER_ROLES.HYBRID && !u.isVerified },
    banned: { label: 'Banned', match: u => u.isBanned },
};

export const UsersList = () => {
    const [users, setUsers] = useState(null);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [busyId, setBusyId] = useState(null);
    const [banning, setBanning] = useState(null); // the user in the ban dialog
    const [reason, setReason] = useState('');

    useEffect(() => {
        // The backend filters each page separately, which hides matches on other
        // pages. Loading everyone and filtering here is correct for a small platform.
        adminAPI.getUsers({ size: 1000 }).then(page => setUsers(page.content), err => setError(errorText(err)));
    }, []);

    const run = async (user, action, message) => {
        setBusyId(user.userId);
        try {
            const updated = await action();
            setUsers(prev => prev.map(u => (u.userId === user.userId ? { ...u, ...updated } : u)));
            toast.success(message);
        } catch (err) {
            toast.error(errorText(err));
        } finally {
            setBusyId(null);
        }
    };

    const confirmBan = async (e) => {
        e.preventDefault();
        const user = banning;
        setBanning(null);
        await run(user, () => adminAPI.banUser(user.userId, reason.trim()), `${user.name} is banned`);
        setReason('');
    };

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!users) return <LoadingSpinner />;

    const query = search.trim().toLowerCase();
    const visible = users.filter(u => FILTERS[filter].match(u) && `${u.name} ${u.email}`.toLowerCase().includes(query));

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Users</h1>

            <div className="flex flex-wrap gap-2">
                {Object.entries(FILTERS).map(([key, { label, match }]) => (
                    <Button key={key} size="sm" variant={filter === key ? 'default' : 'outline'} onClick={() => setFilter(key)}>
                        {label} ({users.filter(match).length})
                    </Button>
                ))}
                <Input className="w-64 ml-auto" aria-label="Search users" placeholder="Search name or email" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <Card>
                <CardContent className="p-0">
                    {visible.length === 0 && <p className="text-center text-gray-500 py-12">No users match</p>}
                    <ul className="divide-y">
                        {visible.map(user => (
                            <li key={user.userId} className="flex flex-wrap items-center gap-3 px-5 py-3">
                                <div className="flex-1 min-w-48">
                                    <p className="font-medium text-gray-900">{user.name}</p>
                                    <p className="text-sm text-gray-500">{user.email} · Joined {formatDate(user.createdAt)}</p>
                                </div>
                                <Badge variant="outline">{user.accountType === USER_ROLES.HYBRID ? 'Provider' : 'Customer'}</Badge>
                                {user.isVerified && <Badge className="bg-green-100 text-green-800">Verified</Badge>}
                                {user.isBanned && <Badge className="bg-red-100 text-red-800">Banned</Badge>}
                                {FILTERS.unverified.match(user) && !user.isBanned && (
                                    <Button size="sm" disabled={busyId === user.userId}
                                        onClick={() => run(user, () => adminAPI.verifyProvider(user.userId), `${user.name} is verified`)}>
                                        Verify
                                    </Button>
                                )}
                                {user.isBanned ? (
                                    <Button size="sm" variant="outline" disabled={busyId === user.userId}
                                        onClick={() => run(user, () => adminAPI.unbanUser(user.userId), `${user.name} can log in again`)}>
                                        Unban
                                    </Button>
                                ) : (
                                    <Button size="sm" variant="outline" className="text-red-600" disabled={busyId === user.userId} onClick={() => setBanning(user)}>
                                        Ban
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <Dialog open={!!banning} onOpenChange={(open) => !open && setBanning(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Ban {banning?.name}?</DialogTitle></DialogHeader>
                    <form onSubmit={confirmBan} className="space-y-4">
                        <p className="text-sm text-gray-600">They will be signed out and unable to log in. You can undo this later.</p>
                        <Input aria-label="Reason" placeholder="Reason" required value={reason} onChange={e => setReason(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setBanning(null)}>Cancel</Button>
                            <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white">Ban user</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};
