import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { EmptyState } from '../../components/shared/EmptyState';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { transactionsAPI } from '../../lib/api';
import { errorText, formatCurrency, formatDate } from '../../lib/utils';
import { PLATFORM_FEE, ROUTES, TRANSACTION_STATUS } from '../../lib/constants';

const FINISHED = [TRANSACTION_STATUS.PAID, TRANSACTION_STATUS.RESOLVED];

const Total = ({ label, amount, note }) => (
    <Card>
        <CardContent className="p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(amount)}</p>
            <p className="text-sm text-gray-500 mt-1">{note}</p>
        </CardContent>
    </Card>
);

export const Transactions = () => {
    const navigate = useNavigate();
    const { user, isProvider } = useAuth();
    const [transactions, setTransactions] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        transactionsAPI.getAll({ size: 100 })
            .then(page => setTransactions(page.content))
            .catch(err => setError(errorText(err)));
    }, []);

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!transactions) return <LoadingSpinner />;

    // A provider can be on either side: paid for work they did, paying for work they posted
    const isIncome = (tx) => tx.providerId === user.userId;
    const received = (tx) => tx.amount * (1 - PLATFORM_FEE);
    const sum = (list, amountOf) => list.reduce((total, tx) => total + amountOf(tx), 0);
    const paid = transactions.filter(tx => tx.status === TRANSACTION_STATUS.PAID);
    const held = transactions.filter(tx => !FINISHED.includes(tx.status));

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Transactions</h1>
                <p className="text-gray-600 mt-1">Your payments and earnings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {isProvider() && (
                    <Total label="Earned" amount={sum(paid.filter(isIncome), received)} note={`After the ${PLATFORM_FEE * 100}% platform fee`} />
                )}
                <Total label="Spent" amount={sum(paid.filter(tx => !isIncome(tx)), tx => tx.amount)} note="On jobs you posted" />
                <Total label="Held in escrow" amount={sum(held, tx => tx.amount)} note="Not released yet" />
            </div>

            <Card>
                <CardHeader><CardTitle>History</CardTitle></CardHeader>
                <CardContent>
                    {transactions.length === 0 ? (
                        <EmptyState title="No transactions yet" description="They appear once an application is accepted" />
                    ) : (
                        <ul className="divide-y">
                            {transactions.map(tx => (
                                <li key={tx.transactionId}>
                                    <button
                                        type="button"
                                        className="w-full flex items-center gap-4 py-3 text-left hover:bg-gray-50"
                                        onClick={() => navigate(isIncome(tx) ? ROUTES.MY_APPLICATIONS : ROUTES.CUSTOMER_JOB_DETAILS(tx.jobId))}
                                    >
                                        {isIncome(tx)
                                            ? <ArrowDownLeft className="w-5 h-5 text-green-600" />
                                            : <ArrowUpRight className="w-5 h-5 text-red-600" />}
                                        <span className="flex-1 min-w-0">
                                            <span className="block font-medium text-gray-900 truncate">{tx.jobTitle}</span>
                                            <span className="block text-sm text-gray-500">
                                                {isIncome(tx) ? `From ${tx.customerName}` : `To ${tx.providerName}`} · {formatDate(tx.committedAt)}
                                            </span>
                                        </span>
                                        <StatusBadge status={tx.status} />
                                        <span className="font-semibold w-20 text-right">{formatCurrency(tx.amount)}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
