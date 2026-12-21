import { Link } from 'react-router-dom';
import { PagedList } from '../../components/shared/PagedList';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../lib/api';
import { formatCurrency, formatDate } from '../../lib/utils';
import { DISPUTE_STATUS, ROUTES, disputeReasonLabel } from '../../lib/constants';

const STATUSES = [
    { value: DISPUTE_STATUS.OPEN, label: 'Open' },
    { value: DISPUTE_STATUS.RESOLVED, label: 'Resolved' },
    { value: DISPUTE_STATUS.APPEALED, label: 'Appealed' },
    { value: '', label: 'All' },
];

export const DisputesList = () => {
    const list = usePagedList(adminAPI.getDisputes, DISPUTE_STATUS.OPEN);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Disputes</h1>
            <PagedList list={list} statuses={STATUSES} emptyText="No disputes here" renderItem={(dispute) => (
                <li key={dispute.disputeId}>
                    <Link to={ROUTES.ADMIN_DISPUTE_DETAILS(dispute.disputeId)} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-gray-50">
                        <div className="flex-1 min-w-48">
                            <p className="font-medium text-gray-900">{dispute.jobTitle}</p>
                            <p className="text-sm text-gray-500">
                                {disputeReasonLabel(dispute.reasonCategory)} · by {dispute.openedByName} · {formatDate(dispute.openedAt)}
                            </p>
                        </div>
                        <StatusBadge status={dispute.status} />
                        <span className="font-medium">{formatCurrency(dispute.amount)}</span>
                    </Link>
                </li>
            )} />
        </div>
    );
};
