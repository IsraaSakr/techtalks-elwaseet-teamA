import { Link } from 'react-router-dom';
import { PagedList } from '../../components/shared/PagedList';
import { usePagedList } from '../../hooks/usePagedList';
import { jobsAPI } from '../../lib/api';
import { formatCurrency, formatDate, formatLocation } from '../../lib/utils';
import { JOB_STATUS, ROUTES } from '../../lib/constants';

// No "All": without a status, the backend only returns open jobs
const STATUSES = [
    { value: JOB_STATUS.OPEN, label: 'Open' },
    { value: JOB_STATUS.IN_REVIEW, label: 'Accepted' },
    { value: JOB_STATUS.IN_PROGRESS, label: 'In progress' },
    { value: JOB_STATUS.COMPLETED, label: 'Completed' },
    { value: JOB_STATUS.CANCELLED, label: 'Cancelled' },
];

export const AdminJobsList = () => {
    const list = usePagedList(jobsAPI.getAll, JOB_STATUS.OPEN);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Jobs</h1>
            <PagedList list={list} statuses={STATUSES} emptyText="No jobs with this status" renderItem={(job) => (
                <li key={job.jobId}>
                    <Link to={ROUTES.ADMIN_JOB_DETAILS(job.jobId)} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-gray-50">
                        <div className="flex-1 min-w-48">
                            <p className="font-medium text-gray-900">{job.title}</p>
                            <p className="text-sm text-gray-500">
                                {job.customer.name} · {formatLocation(job.location)} · {formatDate(job.postedAt)}
                            </p>
                        </div>
                        <span className="text-sm text-gray-600">{job.applicationCount} applications</span>
                        <span className="font-medium">{formatCurrency(job.budgetMin)} - {formatCurrency(job.budgetMax)}</span>
                    </Link>
                </li>
            )} />
        </div>
    );
};
