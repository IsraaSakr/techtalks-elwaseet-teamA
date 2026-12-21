import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, CheckCircle, Clock, MapPin, MessageCircle, Star } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { providersAPI, reviewsAPI } from '../../lib/api';
import { errorText, fileUrl, formatCurrency, formatDate, formatLocation, getInitials } from '../../lib/utils';

const Stars = ({ rating }) => (
    <span className="flex" aria-label={`${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map(n => (
            <Star key={n} className={`w-4 h-4 ${n <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
        ))}
    </span>
);

const Section = ({ title, children }) => (
    <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent>{children}</CardContent>
    </Card>
);

const Empty = ({ children }) => <p className="text-sm text-gray-500">{children}</p>;

export const ProviderProfile = () => {
    const { id } = useParams(); // the provider's profileId
    const navigate = useNavigate();
    const [provider, setProvider] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const data = await providersAPI.getById(id);
                const page = await reviewsAPI.getByProvider(data.userId, { size: 20 });
                setProvider(data);
                setReviews(page.content);
            } catch (err) {
                setError(errorText(err));
            }
        };
        load();
    }, [id]);

    if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
    if (!provider) return <LoadingSpinner />;

    const openWhatsApp = () => {
        const text = encodeURIComponent(`Hello ${provider.name}, I found your profile on ElWaseet.`);
        window.open(`https://wa.me/${provider.phone.replace(/\D/g, '')}?text=${text}`, '_blank', 'noopener');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>

            <Card>
                <CardContent className="p-6 flex flex-wrap items-center gap-6">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={fileUrl(provider.profilePhotoUrl)} alt="" />
                        <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">{getInitials(provider.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1 text-gray-600">
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            {provider.name}
                            {provider.isVerified && <CheckCircle className="w-5 h-5 text-green-600" aria-label="Verified" />}
                        </h1>
                        <p className="flex items-center gap-2"><MapPin className="w-4 h-4" />{formatLocation(provider.location)}</p>
                        <p className="flex items-center gap-2">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            {provider.totalReviews > 0
                                ? `${Number(provider.averageRating).toFixed(1)} from ${provider.totalReviews} review${provider.totalReviews === 1 ? '' : 's'}`
                                : 'No reviews yet'}
                        </p>
                        <p className="flex items-center gap-2"><Briefcase className="w-4 h-4" />{provider.totalJobsCompleted} jobs completed</p>
                        {provider.availabilityDescription && (
                            <p className="flex items-center gap-2"><Clock className="w-4 h-4" />{provider.availabilityDescription}</p>
                        )}
                    </div>
                    <Button variant="outline" onClick={openWhatsApp}>
                        <MessageCircle className="w-4 h-4 mr-2" /> Message on WhatsApp
                    </Button>
                </CardContent>
            </Card>

            <Section title="About">
                {provider.bio ? <p className="text-gray-700 whitespace-pre-line">{provider.bio}</p> : <Empty>No bio yet</Empty>}
                {provider.serviceAreas && <p className="text-sm text-gray-600 mt-3">Works in: {provider.serviceAreas}</p>}
            </Section>

            <Section title="Services">
                {provider.services.length === 0 && <Empty>No services listed yet</Empty>}
                <ul className="divide-y">
                    {provider.services.map(service => (
                        <li key={service.serviceId} className="flex justify-between py-2">
                            <span>{service.serviceName}</span>
                            <span className="font-medium">{formatCurrency(service.price)}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section title="Photos of their work">
                {provider.portfolioPhotos.length === 0 && <Empty>No photos yet</Empty>}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {provider.portfolioPhotos.map(photo => (
                        <img key={photo.photoId} src={fileUrl(photo.photoUrl)} alt="Previous work" className="w-full h-32 object-cover rounded-lg border" />
                    ))}
                </div>
            </Section>

            <Section title={`Reviews (${provider.totalReviews})`}>
                {reviews.length === 0 && <Empty>No reviews yet</Empty>}
                <ul className="divide-y">
                    {reviews.map(review => (
                        <li key={review.reviewId} className="py-3 space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{review.reviewerName}</span>
                                <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                            </div>
                            <Stars rating={review.rating} />
                            {review.comment && <p className="text-sm text-gray-700">{review.comment}</p>}
                        </li>
                    ))}
                </ul>
            </Section>
        </div>
    );
};
