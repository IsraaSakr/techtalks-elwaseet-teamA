import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { CategorySelect } from '../../components/shared/CategorySelect';
import { ProviderCard } from '../../components/shared/ProviderCard';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { EmptyState } from '../../components/shared/EmptyState';
import { providersAPI } from '../../lib/api';
import { errorText } from '../../lib/utils';
import { ROUTES, LOCATIONS } from '../../lib/constants';

export const BrowseProviders = () => {
    const navigate = useNavigate();
    const [filters, setFilters] = useState({ category: 'all', location: 'all', minRating: 'all' });
    const [page, setPage] = useState(0);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false; // drops a slow answer that arrives after the filters changed again
        const active = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== 'all'));

        providersAPI.getAll({ ...active, page, size: 12 })
            .then(data => {
                if (ignore) return;
                setResult(data);
                setError('');
            })
            .catch(err => !ignore && setError(errorText(err)));

        return () => { ignore = true; };
    }, [filters, page]);

    const setFilter = (key) => (value) => {
        setPage(0);
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="space-y-6">
            <div className="text-center py-6">
                <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Browse Providers</h1>
                <p className="text-lg text-gray-600 mt-2">Find trusted service providers in your area</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white border rounded-lg p-4">
                <CategorySelect value={filters.category} onChange={setFilter('category')} allLabel="All categories" />
                <Select value={filters.location} onValueChange={setFilter('location')}>
                    <SelectTrigger aria-label="Location"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All locations</SelectItem>
                        {LOCATIONS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={filters.minRating} onValueChange={setFilter('minRating')}>
                    <SelectTrigger aria-label="Rating"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any rating</SelectItem>
                        <SelectItem value="3">3 stars and up</SelectItem>
                        <SelectItem value="4">4 stars and up</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {error && <p className="text-center text-red-600">{error}</p>}
            {!result && !error && <LoadingSpinner />}
            {result?.content.length === 0 && (
                <EmptyState icon="search" title="No providers found" description="Try changing your filters" />
            )}
            {result?.content.length > 0 && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {result.content.map(provider => (
                            <ProviderCard
                                key={provider.profileId}
                                provider={provider}
                                onViewProfile={(id) => navigate(ROUTES.PROVIDER_PROFILE(id))}
                            />
                        ))}
                    </div>
                    {result.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-4">
                            <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
                            <span className="text-sm text-gray-600">Page {page + 1} of {result.totalPages}</span>
                            <Button variant="outline" disabled={page + 1 >= result.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
