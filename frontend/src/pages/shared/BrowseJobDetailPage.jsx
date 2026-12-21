import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, DollarSign, Clock, User, Tag, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { jobsAPI } from '../../lib/api';
import { formatRelativeTime, formatLocation, fileUrl } from '../../lib/utils';
import { ROUTES, JOB_STATUS } from '../../lib/constants';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { useAuth } from '../../hooks/useAuth';

const URGENCY_COLORS = {
    LOW: 'bg-gray-100 text-gray-700 border-gray-200',
    MEDIUM: 'bg-blue-100 text-blue-700 border-blue-200',
    HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
};

export const BrowseJobDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isProvider } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true);
                // GET /api/jobs/{id} returns the job object directly
                const data = await jobsAPI.getById(id);
                setJob(data);
            } catch (err) {
                setError('Job not found or you do not have permission to view it.');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
                <AlertCircle className="w-12 h-12 text-red-400" />
                <p className="text-gray-600">{error}</p>
                <Button variant="outline" onClick={() => navigate(-1)}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
                </Button>
            </div>
        );
    }

    if (!job) return null;

    const urgencyClass = URGENCY_COLORS[job.urgency] || 'bg-gray-100 text-gray-700 border-gray-200';
    const isOwner = job.customer?.id === user?.userId;
    const canApply = isProvider() && !isOwner && job.status === JOB_STATUS.OPEN;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Back */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Browse Jobs
            </button>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-3">
                        <CardTitle className="text-2xl font-bold text-gray-900 leading-tight">
                            {job.title}
                        </CardTitle>
                        <div className="flex flex-col gap-2 items-end flex-shrink-0">
                            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${urgencyClass}`}>
                                {job.urgency}
                            </span>
                            <StatusBadge status={job.status} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <DollarSign className="w-4 h-4 text-green-600 flex-shrink-0" />
                            <span className="font-medium text-gray-900">
                                ${job.budgetMin} – ${job.budgetMax}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <span>{formatLocation(job.location)}</span>
                        </div>
                        {job.category && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Tag className="w-4 h-4 text-purple-500 flex-shrink-0" />
                                <span>{job.category}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span>{job.postedAt ? formatRelativeTime(job.postedAt) : 'Recently posted'}</span>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Description */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
                        <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                            {job.description}
                        </p>
                    </div>

                    {/* Photos */}
                    {job.photoUrls?.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">Photos</h3>
                            <div className="flex gap-3 flex-wrap">
                                {job.photoUrls.map((url, i) => (
                                    <img
                                        key={i}
                                        src={fileUrl(url)}
                                        alt={`Job photo ${i + 1}`}
                                        className="w-28 h-28 object-cover rounded-lg border border-gray-200"
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Customer Info */}
                    {job.customer && (
                        <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                <User className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{job.customer.name}</p>
                                <p className="text-xs text-gray-500">{formatLocation(job.customer.location)}</p>
                            </div>
                            <div className="ml-auto text-right">
                                <p className="text-xs text-gray-500">Applications</p>
                                <p className="text-lg font-bold text-gray-900">{job.applicationCount ?? 0}</p>
                            </div>
                        </div>
                    )}

                    {canApply && (
                        <Button className="w-full" onClick={() => navigate(ROUTES.PROVIDER_JOB_DETAILS(id))}>
                            Apply to this job
                        </Button>
                    )}
                    {isOwner && (
                        <Button className="w-full" onClick={() => navigate(ROUTES.CUSTOMER_JOB_DETAILS(id))}>
                            Manage this job
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
