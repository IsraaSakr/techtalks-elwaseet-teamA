import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { LoadingSpinner } from './LoadingSpinner';

// Status buttons, a list and previous/next. `list` comes from usePagedList
export const PagedList = ({ list, statuses, emptyText, renderItem }) => {
    const { status, page, result, error, setStatus, setPage } = list;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {statuses.map(s => (
                    <Button key={s.value} size="sm" variant={status === s.value ? 'default' : 'outline'} onClick={() => setStatus(s.value)}>
                        {s.label}
                    </Button>
                ))}
            </div>

            {error && <p className="text-center text-red-600 py-6">{error}</p>}
            {!result && !error && <LoadingSpinner />}
            {result && !error && (
                <Card>
                    <CardContent className="p-0">
                        {result.content.length === 0 && <p className="text-center text-gray-500 py-12">{emptyText}</p>}
                        <ul className="divide-y">{result.content.map(renderItem)}</ul>
                    </CardContent>
                </Card>
            )}
            {result?.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4">
                    <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
                    <span className="text-sm text-gray-600">Page {page + 1} of {result.totalPages}</span>
                    <Button variant="outline" disabled={page + 1 >= result.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
                </div>
            )}
        </div>
    );
};
