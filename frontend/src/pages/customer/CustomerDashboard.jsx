import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useRef } from 'react';
import { PlusCircle, Briefcase, Clock, CheckCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { JobCard } from '../../components/shared/JobCard';
import SpotlightCard from '../../components/ui/SpotlightCard';
import CountUp from '../../components/ui/CountUp';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { EmptyState } from '../../components/shared/EmptyState';
import { jobsAPI, transactionsAPI } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES, JOB_STATUS, TRANSACTION_STATUS } from '../../lib/constants';
import ScrollReveal from '../../components/ui/ScrollReveal';

// The job itself never becomes paid or disputed: only its escrow transaction does
const getStage = (job, transaction) => {
    const { PAID, DISPUTED, RESOLVED } = TRANSACTION_STATUS;
    return [PAID, DISPUTED, RESOLVED].includes(transaction?.status) ? transaction.status : job.status;
};

const TAB_STAGES = {
    active: [JOB_STATUS.IN_REVIEW, JOB_STATUS.IN_PROGRESS],
    pending: [JOB_STATUS.OPEN],
    completed: [JOB_STATUS.COMPLETED],
    paid: [TRANSACTION_STATUS.PAID],
    disputed: [TRANSACTION_STATUS.DISPUTED, TRANSACTION_STATUS.RESOLVED],
};

const JobList = ({ jobs }) => {
    const navigate = useNavigate();
    const scrollContainerRef = useRef(null);

    const scroll = (direction) => {
        const container = scrollContainerRef.current;
        if (container) {
            const scrollAmount = container.clientWidth / 2;
            container.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="relative group">
            {/* Left Button - Desktop Only */}
            <Button
                variant="outline"
                size="icon"
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 rounded-full shadow-lg bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                onClick={() => scroll('left')}
            >
                <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Container: Grid on Mobile, Scroll on Desktop */}
            <div 
                ref={scrollContainerRef}
                className="grid grid-cols-2 gap-4 pb-4 px-2 -mx-2 bg-transparent md:flex md:overflow-x-auto md:scrollbar-hide md:snap-x"
            >
                {jobs.map((job) => (
                    <JobCard
                        key={job.jobId}
                        job={job}
                        status={job.stage}
                        onViewDetails={(id) => navigate(ROUTES.CUSTOMER_JOB_DETAILS(id))}
                        className="w-full md:w-[calc(33.33%-11px)] md:min-w-[calc(33.33%-11px)] md:flex-shrink-0 md:snap-start"
                    />
                ))}
            </div>

            {/* Right Button - Desktop Only */}
            <Button
                variant="outline"
                size="icon"
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 rounded-full shadow-lg bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => scroll('right')}
            >
                <ChevronRight className="h-5 w-5" />
            </Button>
        </div>
    );
};

export const CustomerDashboard = () => {
    const { isProvider } = useAuth();
    const [activeTab, setActiveTab] = useState('all');
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const [page, transactions] = await Promise.all([
                    jobsAPI.getMyJobs({ size: 100 }),
                    transactionsAPI.getAllByJob(),
                ]);
                setJobs(page.content.map(job => ({ ...job, stage: getStage(job, transactions[job.jobId]) })));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const filterJobs = (tab) => jobs.filter(job => TAB_STAGES[tab].includes(job.stage));

    const stats = {
        active: filterJobs('active').length,
        pending: filterJobs('completed').length,
        completed: filterJobs('paid').length,
    };

    if (loading) {
        return <LoadingSpinner />;
    }
    return (
        <div className="space-y-6" >
            {error && <p className="text-center text-red-600">{error}</p>}
            {/* Header */}
            <ScrollReveal>
                <div className="flex flex-col items-center justify-center gap-2 text-center py-8">
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight sm:text-5xl">{isProvider() ? 'My Posted Jobs' : 'Dashboard'}</h1>
                    <p className="text-lg text-gray-600 max-w-2xl">Manage your jobs and track progress from one central hub</p>
                </div>
            </ScrollReveal>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-2 md:gap-6">
                <ScrollReveal delay={0.1} className="h-full">
                    <div onClick={() => setActiveTab('active')} className="h-full cursor-pointer">
                        <SpotlightCard className="h-full bg-white border-gray-200" spotlightColor="rgba(59, 130, 246, 0.2)">
                            <div className="flex flex-row items-center justify-between pb-2">
                            <h3 className="text-sm font-medium text-gray-500">
                                Active Jobs
                            </h3>
                            <Briefcase className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-gray-900">
                                <CountUp
                                    from={0}
                                    to={stats.active}
                                    separator=","
                                    direction="up"
                                    duration={1}
                                    className="count-up-text"
                                />
                            </div>
                            <p className="text-sm text-gray-500 mt-1">Currently in progress</p>
                        </div>
                    </SpotlightCard>
                    </div>
                </ScrollReveal>

                <ScrollReveal delay={0.2} className="h-full">
                    <div onClick={() => setActiveTab('completed')} className="h-full cursor-pointer">
                        <SpotlightCard className="h-full bg-white border-gray-200" spotlightColor="rgba(234, 179, 8, 0.2)">
                            <div className="flex flex-row items-center justify-between pb-2">
                                <h3 className="text-sm font-medium text-gray-500">
                                    Pending Confirmation
                                </h3>
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-gray-900">
                                    <CountUp
                                        from={0}
                                        to={stats.pending}
                                        separator=","
                                        direction="up"
                                        duration={1}
                                        className="count-up-text"
                                    />
                                </div>
                                <p className="text-sm text-gray-500 mt-1">Awaiting your confirmation</p>
                            </div>
                        </SpotlightCard>
                    </div>
                </ScrollReveal>

                <ScrollReveal delay={0.3} className="h-full">
                    <div onClick={() => setActiveTab('paid')} className="h-full cursor-pointer">
                        <SpotlightCard className="h-full bg-white border-gray-200" spotlightColor="rgba(34, 197, 94, 0.2)">
                            <div className="flex flex-row items-center justify-between pb-2">
                                <h3 className="text-sm font-medium text-gray-500">
                                    Paid Jobs
                                </h3>
                                <CheckCircle className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-gray-900">
                                    <CountUp
                                        from={0}
                                        to={stats.completed}
                                        separator=","
                                        direction="up"
                                        duration={1}
                                        className="count-up-text"
                                    />
                                </div>
                                <p className="text-sm text-gray-500 mt-1">Successfully finished</p>
                            </div>
                        </SpotlightCard>
                    </div>
                </ScrollReveal>
             </div>

            {/* Jobs List */}
            <ScrollReveal delay={0.4}>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-center border-b border-gray-200 border-b-2 pb-2">Your Jobs</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <TabsList className="grid w-full grid-cols-6 bg-transparent p-1 gap-2">
                                <TabsTrigger 
                                    value="all"
                                    className="data-[state=active]:bg-blue-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-blue-600 data-[state=active]:border-blue-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    All
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="active"
                                    className="data-[state=active]:bg-blue-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-blue-600 data-[state=active]:border-blue-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    Active
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="pending"
                                    className="data-[state=active]:bg-yellow-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-yellow-600 data-[state=active]:border-yellow-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    Open
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="completed"
                                    className="data-[state=active]:bg-orange-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-orange-600 data-[state=active]:border-orange-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    Completed
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="paid"
                                    className="data-[state=active]:bg-green-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-green-600 data-[state=active]:border-green-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    Paid
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="disputed"
                                    className="data-[state=active]:bg-red-500/10 data-[state=active]:backdrop-blur-sm data-[state=active]:text-red-600 data-[state=active]:border-red-200/50 data-[state=active]:border shadow-none rounded-lg transition-all duration-300"
                                >
                                    Disputed
                                </TabsTrigger>
                            </TabsList>
    
                            <TabsContent value="all" className="mt-6">
                                {jobs.length === 0 ? (
                                    <EmptyState
                                        title="No jobs yet"
                                        description="Post your first job to get started with finding local service providers"
                                        action={
                                            <Link to={ROUTES.POST_JOB}>
                                                <Button>
                                                    <PlusCircle className="mr-2 w-4 h-4" />
                                                    Post Your First Job
                                                </Button>
                                            </Link>
                                        }
                                    />
                                ) : (
                                    <JobList jobs={jobs} />
                                )}
                            </TabsContent>
    
                            <TabsContent value="active" className="mt-6">
                                {filterJobs('active').length === 0 ? (
                                    <EmptyState
                                        title="No active jobs"
                                        description="You don't have any jobs in progress at the moment"
                                    />
                                ) : (
                                    <JobList jobs={filterJobs('active')} />
                                )}
                            </TabsContent>
    
                            <TabsContent value="pending" className="mt-6">
                                {filterJobs('pending').length === 0 ? (
                                    <EmptyState
                                        title="No open jobs"
                                        description="You don't have any open jobs waiting for providers"
                                    />
                                ) : (
                                    <JobList jobs={filterJobs('pending')} />
                                )}
                            </TabsContent>

                            <TabsContent value="completed" className="mt-6">
                                {filterJobs('completed').length === 0 ? (
                                    <EmptyState
                                        title="No completed jobs"
                                        description="You don't have any jobs marked as completed by providers"
                                    />
                                ) : (
                                    <JobList jobs={filterJobs('completed')} />
                                )}
                            </TabsContent>
    
                            <TabsContent value="paid" className="mt-6">
                                {filterJobs('paid').length === 0 ? (
                                    <EmptyState
                                        title="No paid jobs"
                                        description="Jobs you confirmed and paid will appear here"
                                    />
                                ) : (
                                    <JobList jobs={filterJobs('paid')} />
                                )}
                            </TabsContent>

                            <TabsContent value="disputed" className="mt-6">
                                {filterJobs('disputed').length === 0 ? (
                                    <EmptyState
                                        title="No disputed jobs"
                                        description="Jobs with reported issues will appear here"
                                    />
                                ) : (
                                    <JobList jobs={filterJobs('disputed')} />
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </ScrollReveal>
        </div>
    );
};
