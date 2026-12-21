import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { AccountForm } from '../../components/shared/AccountForm';
import { CategorySelect } from '../../components/shared/CategorySelect';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { userAPI } from '../../lib/api';
import { errorText, fileUrl, formatCurrency, validators } from '../../lib/utils';
import { VALIDATION } from '../../lib/constants';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// The backend keeps working hours as one text, e.g. "Mon, Tue, Fri | 08:00 - 17:00"
const formatHours = ({ days, from, to }) => `${DAYS.filter(d => days.includes(d)).join(', ')} | ${from} - ${to}`;
const parseHours = (text) => {
    const match = /^(.+) \| (\d\d:\d\d) - (\d\d:\d\d)$/.exec(text || '');
    return match
        ? { days: match[1].split(', '), from: match[2], to: match[3] }
        : { days: [], from: '08:00', to: '17:00' };
};

export const EditProfile = () => {
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState('');

    const load = useCallback(
        () => userAPI.getProviderProfile().then(setProfile, err => setError(errorText(err))),
        []
    );

    useEffect(() => {
        load();
    }, [load]);

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!profile) return <LoadingSpinner />;

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-12">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Edit Profile</h1>
                <p className="text-gray-600 mt-1">This is what customers see when they look for a provider</p>
            </div>
            <AccountForm />
            <AboutForm profile={profile} />
            <Services services={profile.services} onChange={load} />
            <Portfolio photos={profile.portfolioPhotos} onChange={load} />
        </div>
    );
};

const AboutForm = ({ profile }) => {
    const [bio, setBio] = useState(profile.bio || '');
    const [serviceAreas, setServiceAreas] = useState(profile.serviceAreas || '');
    const [hours, setHours] = useState(parseHours(profile.availabilityDescription));
    const [saving, setSaving] = useState(false);

    const toggleDay = (day) => setHours(prev => ({
        ...prev,
        days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (hours.days.length && hours.from >= hours.to) return toast.error('Your end time must be after your start time');

        setSaving(true);
        try {
            await userAPI.updateProviderProfile({
                bio,
                serviceAreas,
                availabilityDescription: hours.days.length ? formatHours(hours) : '',
            });
            toast.success('Your provider page is saved');
        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>About you</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea id="bio" rows={4} maxLength={1000} value={bio} onChange={e => setBio(e.target.value)}
                            placeholder="Your experience and what you're good at" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="areas">Areas you serve</Label>
                        <Input id="areas" maxLength={1000} value={serviceAreas} onChange={e => setServiceAreas(e.target.value)}
                            placeholder="e.g. Beirut, Jounieh, Baabda" />
                    </div>
                    <div className="space-y-2">
                        <Label>Working days and hours</Label>
                        <div className="flex flex-wrap gap-2">
                            {DAYS.map(day => (
                                <Button key={day} type="button" size="sm" aria-pressed={hours.days.includes(day)}
                                    variant={hours.days.includes(day) ? 'default' : 'outline'} onClick={() => toggleDay(day)}>
                                    {day}
                                </Button>
                            ))}
                        </div>
                        <div className="flex items-center gap-2">
                            <Input type="time" aria-label="From" className="w-36" value={hours.from} required
                                onChange={e => setHours(prev => ({ ...prev, from: e.target.value }))} />
                            <span className="text-sm text-gray-500">to</span>
                            <Input type="time" aria-label="To" className="w-36" value={hours.to} required
                                onChange={e => setHours(prev => ({ ...prev, to: e.target.value }))} />
                        </div>
                    </div>
                    <Button type="submit" disabled={saving}>
                        <Save className="w-4 h-4 mr-2" />
                        {saving ? 'Saving...' : 'Save'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};

const EMPTY_SERVICE = { serviceName: '', price: '', categoryId: '' };

const Services = ({ services, onChange }) => {
    const [form, setForm] = useState(EMPTY_SERVICE);
    const [busy, setBusy] = useState(false);

    const run = async (action, message) => {
        setBusy(true);
        try {
            await action();
            await onChange();
            toast.success(message);
            return true;
        } catch (error) {
            toast.error(errorText(error));
            return false;
        } finally {
            setBusy(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!form.categoryId) return toast.error('Please choose a category');
        const added = await run(() => userAPI.addService({
            serviceName: form.serviceName.trim(),
            price: Number(form.price),
            categoryId: Number(form.categoryId),
        }), 'Service added');
        if (added) setForm(EMPTY_SERVICE);
    };

    return (
        <Card>
            <CardHeader><CardTitle>Services</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {services.length === 0 && <p className="text-sm text-gray-500">Add your first service so customers can find you.</p>}
                {services.map(service => (
                    <div key={service.serviceId} className="flex items-center justify-between border rounded-lg px-4 py-2">
                        <span className="font-medium">{service.serviceName}</span>
                        <span className="flex items-center gap-3">
                            {formatCurrency(service.price)}
                            <Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={`Delete ${service.serviceName}`}
                                onClick={() => run(() => userAPI.deleteService(service.serviceId), 'Service deleted')}>
                                <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                        </span>
                    </div>
                ))}
                <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_7rem_auto] gap-2">
                    <Input aria-label="Service name" placeholder="Service name" required maxLength={255} value={form.serviceName}
                        onChange={e => setForm(prev => ({ ...prev, serviceName: e.target.value }))} />
                    <CategorySelect value={form.categoryId} onChange={value => setForm(prev => ({ ...prev, categoryId: value }))} />
                    <Input aria-label="Price" type="number" min="0.01" step="0.01" placeholder="Price $" required value={form.price}
                        onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))} />
                    <Button type="submit" disabled={busy}><Plus className="w-4 h-4 mr-1" />Add</Button>
                </form>
            </CardContent>
        </Card>
    );
};

const Portfolio = ({ photos, onChange }) => {
    const [busy, setBusy] = useState(false);

    const run = async (action, message) => {
        setBusy(true);
        try {
            await action();
            await onChange();
            toast.success(message);
        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setBusy(false);
        }
    };

    const handleUpload = (e) => {
        const files = Array.from(e.target.files);
        e.target.value = ''; // lets the user pick the same file again
        if (files.length === 0) return;
        if (files.some(f => !validators.fileType(f) || !validators.fileSize(f))) {
            return toast.error(`Photos must be JPEG, PNG or WebP, up to ${VALIDATION.MAX_FILE_SIZE_MB}MB each`);
        }
        if (photos.length + files.length > VALIDATION.MAX_PORTFOLIO_PHOTOS) {
            return toast.error(`You can have up to ${VALIDATION.MAX_PORTFOLIO_PHOTOS} photos`);
        }
        run(() => userAPI.uploadPortfolio(files), 'Photos added');
    };

    return (
        <Card>
            <CardHeader><CardTitle>Photos of your work</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {photos.map(photo => (
                        <div key={photo.photoId} className="relative">
                            <img src={fileUrl(photo.photoUrl)} alt="Portfolio" className="w-full h-28 object-cover rounded-lg border" />
                            <Button type="button" size="icon" variant="outline" disabled={busy} aria-label="Delete photo"
                                className="absolute top-1 right-1 h-7 w-7 bg-white"
                                onClick={() => run(() => userAPI.deletePortfolioPhoto(photo.photoUrl), 'Photo deleted')}>
                                <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                        </div>
                    ))}
                </div>
                <input type="file" aria-label="Add photos" multiple accept=".jpg,.jpeg,.png,.webp" disabled={busy}
                    onChange={handleUpload} className="block text-sm" />
            </CardContent>
        </Card>
    );
};
