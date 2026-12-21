import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { disputesAPI, transactionsAPI } from '../../lib/api';
import { errorText } from '../../lib/utils';
import { ROUTES, DISPUTE_REASONS } from '../../lib/constants';
import { toast } from 'react-hot-toast';

export const DisputeJob = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [reason, setReason] = useState('');
    const [description, setDescription] = useState('');
    const [evidence, setEvidence] = useState([]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const transaction = (await transactionsAPI.getAllByJob())[id];
            if (!transaction) {
                toast.error('This job has no payment to dispute yet');
                return;
            }
            await disputesAPI.open({
                transactionId: transaction.transactionId,
                reasonCategory: reason,
                description,
            }, evidence);
            toast.success('Report submitted successfully');
            navigate(ROUTES.CUSTOMER_JOB_DETAILS(id));
        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Report a Problem</h1>
                <p className="text-gray-600 mt-1">Please describe the issue with this job or provider</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Dispute Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="reason">Reason for Dispute</Label>
                            <Select onValueChange={setReason} required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a reason" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DISPUTE_REASONS.map(r => (
                                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Please provide more details about the issue..."
                                className="min-h-[150px]"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="evidence">Photos (optional, up to 5)</Label>
                            <input
                                id="evidence"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                multiple
                                className="block w-full text-sm"
                                onChange={(e) => {
                                    const files = Array.from(e.target.files);
                                    if (files.length > 5) toast.error('Only the first 5 photos will be sent');
                                    setEvidence(files.slice(0, 5));
                                }}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate(ROUTES.CUSTOMER_JOB_DETAILS(id))}
                            >
                                Cancel
                            </Button>
                            <Button 
                                type="submit" 
                                variant="destructive"
                                disabled={loading || !reason}
                            >
                                {loading ? 'Submitting...' : 'Submit Report'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
