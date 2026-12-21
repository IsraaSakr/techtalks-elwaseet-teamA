import { MapPin, Star, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { fileUrl, formatLocation, getInitials } from '../../lib/utils';

export const ProviderCard = ({ provider, onViewProfile }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
        <CardContent className="p-5 flex flex-col h-full gap-3">
            <div className="flex items-start gap-4">
                <Avatar className="w-14 h-14">
                    <AvatarImage src={fileUrl(provider.profilePhotoUrl)} alt="" />
                    <AvatarFallback className="bg-blue-100 text-blue-600">{getInitials(provider.userName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        {provider.userName}
                        {provider.isVerified && <CheckCircle className="w-4 h-4 text-green-600" aria-label="Verified" />}
                    </h3>
                    <p className="flex items-center gap-1 text-sm text-gray-600">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        {provider.totalReviews > 0
                            ? `${Number(provider.averageRating).toFixed(1)} (${provider.totalReviews})`
                            : 'No reviews yet'}
                    </p>
                    <p className="flex items-center gap-1 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        {formatLocation(provider.location)}
                    </p>
                </div>
            </div>

            {provider.bio && <p className="text-sm text-gray-600 line-clamp-2">{provider.bio}</p>}

            <div className="flex flex-wrap gap-2">
                {provider.services.slice(0, 3).map((service, index) => (
                    <Badge key={index} variant="outline">{service}</Badge>
                ))}
                {provider.services.length > 3 && <Badge variant="outline">+{provider.services.length - 3} more</Badge>}
            </div>

            <Button className="w-full mt-auto" onClick={() => onViewProfile(provider.profileId)}>View Profile</Button>
        </CardContent>
    </Card>
);
