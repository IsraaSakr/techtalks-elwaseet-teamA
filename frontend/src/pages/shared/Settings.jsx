import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { useAuth } from '../../hooks/useAuth';
import { authAPI } from '../../lib/api';
import { errorText } from '../../lib/utils';
import { ROUTES } from '../../lib/constants';

// Same rule as the backend's ChangePasswordRequest
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

const FIELDS = [
    { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
    { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
    { name: 'confirmPassword', label: 'Repeat new password', autoComplete: 'new-password' },
];

export const Settings = () => {
    const { user, logout } = useAuth();
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.newPassword !== form.confirmPassword) return toast.error('The new passwords do not match');
        if (!PASSWORD_RULE.test(form.newPassword)) return toast.error('The new password does not follow the rules below it');

        setSaving(true);
        try {
            await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
            toast.success('Your password is changed');
            setForm(EMPTY);
        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h1>

            <Card>
                <CardHeader><CardTitle>Change password</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
                        {FIELDS.map(({ name, label, autoComplete }) => (
                            <div key={name} className="space-y-2">
                                <Label htmlFor={name}>{label}</Label>
                                <Input id={name} type="password" required autoComplete={autoComplete} value={form[name]}
                                    onChange={e => setForm(prev => ({ ...prev, [name]: e.target.value }))} />
                                {name === 'newPassword' && (
                                    <p className="text-sm text-gray-500">At least 8 characters, with an uppercase and lowercase letter, a number, and one of @ $ ! % * ? &amp;</p>
                                )}
                            </div>
                        ))}
                        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Change password'}</Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Account</CardTitle></CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-gray-700">Signed in as {user.email}</p>
                    <div className="flex gap-2">
                        <Link to={ROUTES.PROFILE}><Button variant="outline">Edit my details</Button></Link>
                        <Button variant="outline" onClick={logout}>Sign out</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
