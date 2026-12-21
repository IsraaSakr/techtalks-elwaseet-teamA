import { useState, useEffect } from 'react';
import { errorText } from '../lib/utils';

/**
 * Loads one page of a backend list for the chosen status.
 * `fetchPage` must be a stable function, such as one from lib/api.js.
 */
export const usePagedList = (fetchPage, initialStatus) => {
    const [query, setQuery] = useState({ status: initialStatus, page: 0 });
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;
        fetchPage({ status: query.status || undefined, page: query.page, size: 10 }).then(
            data => {
                if (ignore) return;
                setResult(data);
                setError('');
            },
            err => !ignore && setError(errorText(err))
        );
        return () => { ignore = true; };
    }, [fetchPage, query]);

    return {
        ...query,
        result,
        error,
        setStatus: (status) => setQuery({ status, page: 0 }),
        setPage: (page) => setQuery(prev => ({ ...prev, page })),
    };
};
