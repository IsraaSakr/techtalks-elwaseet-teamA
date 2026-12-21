import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../hooks/useAuth';
import { userAPI } from '../../lib/api';
import { errorText } from '../../lib/utils';
import { LOCATIONS } from '../../lib/constants';

// Name, phone and location: the details every user has
export const AccountForm = () => {
    const { user, updateUser } = useAuth();
    const [form, setForm] = useState({ name: user.name, phone: user.phone, location: user.location });
    const [saving, setSaving] = useState(false);

    // Only send what changed, so an old phone number never blocks a name change
    const changes = Object.fromEntries(Object.entries(form).filter(([key, value]) => value !== user[key]));

    const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return toast.error('Your name cannot be empty');
        if (changes.phone && !/^\+961\d{8}$/.test(changes.phone)) {
            return toast.error('Phone must be +961 followed by 8 digits, e.g. +96171234567');
        }

        setSaving(true);
        try {
            const updated = await userAPI.updateProfile(changes);
            updateUser({ ...user, ...updated });
            toast.success('Your details are saved');
        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Personal details</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full name</Label>
                            <Input id="name" maxLength={255} value={form.name} onChange={e => setField('name', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email (cannot be changed)</Label>
                            <Input id="email" value={user.email} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" value={form.phone} onChange={e => setField('phone', e.target.value.trim())} />
                        </div>
                        <div className="space-y-2">
                            <Label>Location</Label>
                            <Select value={form.location} onValueChange={value => setField('location', value)}>
                                <SelectTrigger aria-label="Location"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {LOCATIONS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <Button type="submit" disabled={saving || Object.keys(changes).length === 0}>
                        <Save className="w-4 h-4 mr-2" />
                        {saving ? 'Saving...' : 'Save details'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};
