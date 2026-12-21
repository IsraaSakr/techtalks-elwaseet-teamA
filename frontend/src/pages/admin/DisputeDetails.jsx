import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { PrivateImage } from '../../components/shared/PrivateImage';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { adminAPI } from '../../lib/api';
import { errorText, formatCurrency, formatDateTime } from '../../lib/utils';
import { DISPUTE_STATUS, disputeReasonLabel } from '../../lib/constants';

const RESOLUTIONS = {
    PROVIDER_FULL: 'Pay the provider in full',
    CUSTOMER_FULL: 'Refund the customer in full',
    SPLIT: 'Split the money',
    FIX_REQUIRED: 'Provider must fix the work',
};
// FIX_REQUIRED is left out on purpose: the backend then has no way to ever release the money
const CHOICES = ['PROVIDER_FULL', 'CUSTOMER_FULL', 'SPLIT'];

const Party = ({ title, person }) => (
    <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="font-medium text-gray-900">{person.name}</p>
        <p className="text-sm text-gray-600">{person.email}</p>
        <p className="text-sm text-gray-600">{person.phone}</p>
    </div>
);

export const DisputeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dispute, setDispute] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        adminAPI.getDisputeById(id).then(setDispute, err => setError(errorText(err)));
    }, [id]);

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!dispute) return <LoadingSpinner />;

    const canResolve = [DISPUTE_STATUS.OPEN, DISPUTE_STATUS.UNDER_REVIEW].includes(dispute.status);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button>

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{dispute.jobTitle}</h1>
                    <p className="text-gray-600 mt-1">Opened {formatDateTime(dispute.openedAt)} · {formatCurrency(dispute.amount)} in escrow</p>
                </div>
                <StatusBadge status={dispute.status} />
            </div>

            <Card>
                <CardHeader><CardTitle>{disputeReasonLabel(dispute.reasonCategory)}</CardTitle></CardHeader>
                <CardContent className="space-y-5">
                    <p className="text-gray-700 whitespace-pre-line">{dispute.description}</p>
                    {dispute.evidencePhotoUrls.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {dispute.evidencePhotoUrls.map(path => (
                                <PrivateImage key={path} path={path} alt="Evidence" className="w-full h-32 object-cover rounded-lg border" />
                            ))}
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                        <Party title="Customer" person={dispute.customer} />
                        <Party title="Provider" person={dispute.provider} />
                    </div>
                    <div className="border-t pt-4">
                        <p className="text-sm text-gray-500">Original job</p>
                        <p className="text-gray-700 whitespace-pre-line">{dispute.jobDescription}</p>
                    </div>
                </CardContent>
            </Card>

            {canResolve
                ? <ResolveForm dispute={dispute} onResolved={() => adminAPI.getDisputeById(id).then(setDispute)} />
                : <Decision dispute={dispute} />}
        </div>
    );
};

const Decision = ({ dispute }) => (
    <Card>
        <CardHeader><CardTitle>Decision</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-gray-700">
            <p className="font-medium">
                {RESOLUTIONS[dispute.resolution]}
                {dispute.resolution === 'SPLIT' && ` (provider ${dispute.providerSplitPercentage}%, customer ${dispute.customerSplitPercentage}%)`}
            </p>
            {dispute.resolutionNotes && <p className="whitespace-pre-line">{dispute.resolutionNotes}</p>}
            <p className="text-sm text-gray-500">By {dispute.resolvedByName} on {formatDateTime(dispute.resolvedAt)}</p>
            {dispute.appealReason && <p className="border-t pt-3">Appeal: {dispute.appealReason}</p>}
        </CardContent>
    </Card>
);

const ResolveForm = ({ dispute, onResolved }) => {
    const [resolution, setResolution] = useState('');
    const [providerShare, setProviderShare] = useState(50);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!resolution) return toast.error('Please choose a decision');

        setSaving(true);
        try {
            await adminAPI.resolveDispute(dispute.disputeId, {
                resolution,
                resolutionNotes: notes.trim(),
                ...(resolution === 'SPLIT' && {
                    providerSplitPercentage: Number(providerShare),
                    customerSplitPercentage: 100 - Number(providerShare),
                }),
            });
            toast.success('Dispute resolved');
            await onResolved();
        } catch (err) {
            toast.error(errorText(err));
            setSaving(false);
        }
    };

    const providerAmount = dispute.amount * providerShare / 100;

    return (
        <Card>
            <CardHeader><CardTitle>Your decision</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        {CHOICES.map(choice => (
                            <label key={choice} className="flex items-center gap-3 border rounded-lg px-4 py-3 cursor-pointer">
                                <input type="radio" name="resolution" checked={resolution === choice} onChange={() => setResolution(choice)} />
                                {RESOLUTIONS[choice]}
                            </label>
                        ))}
                    </div>
                    {resolution === 'SPLIT' && (
                        <div className="space-y-2">
                            <Label htmlFor="share">Provider's share (%)</Label>
                            <Input id="share" type="number" min="1" max="99" step="1" required className="w-32" value={providerShare} onChange={e => setProviderShare(e.target.value)} />
                            <p className="text-sm text-gray-600">
                                Provider gets {formatCurrency(providerAmount)}, customer gets {formatCurrency(dispute.amount - providerAmount)}
                            </p>
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Explanation (sent to both sides)</Label>
                        <Textarea id="notes" rows={4} required maxLength={2000} value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>
                    <p className="text-sm text-gray-600">This moves the money and cannot be undone here.</p>
                    <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Resolve dispute'}</Button>
                </form>
            </CardContent>
        </Card>
    );
};
