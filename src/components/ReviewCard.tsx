
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Image, Video, ExternalLink } from 'lucide-react';
import { formatCuisineTypes, formatPriceRange, getHalaalStatus } from '@/utils/formatters';

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  photos: string[];
  tiktok_url: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
    cuisine_type?: string;
    price_range?: string;
    is_halaal_certified?: boolean;
    certification_body?: string;
    halaal_certificate_url?: string;
  };
  likes_count: number;
}

interface ReviewCardProps {
  review: Review;
  restaurantImage?: string;
}

const ReviewCard = ({ review, restaurantImage }: ReviewCardProps) => {
  const getPlaceholderImage = (restaurantId: string) => {
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5',
      'photo-1517248135467-4c7edcad34c4',
      'photo-1414235077428-338989a2e8c0',
      'photo-1424847651672-bf20a4b0982b',
      'photo-1559339352-11d035aa65de',
      'photo-1565299624946-b28f40a0ca4b'
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=300&h=200&fit=crop`;
  };

  const halaalStatus = getHalaalStatus(review.restaurants);

  return (
    <Card className="hover:shadow-lg transition-all duration-200 animate-fade-in">
      <CardContent className="p-0">
        <div className="flex gap-4 p-4">
          {/* Restaurant Cover Image */}
          <div className="flex-shrink-0 relative">
            <img
              src={restaurantImage || getPlaceholderImage(review.restaurants.id)}
              alt={review.restaurants.name}
              className="w-24 h-16 md:w-32 md:h-20 object-cover rounded-lg"
            />
            {/* Halaal Badge on Image */}
            {halaalStatus.isHalaal && (
              <div className="absolute -top-1 -right-1">
                <Badge className={`${halaalStatus.badgeClass} border text-xs px-1 py-0`}>
                  {halaalStatus.badgeText === 'Community Verified' ? 'CV' : 'H'}
                </Badge>
              </div>
            )}
          </div>

          {/* Review Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <Link 
                  to={`/restaurant/${review.restaurants.id}`}
                  className="font-semibold text-gradient hover:opacity-80 line-clamp-1 text-sm md:text-base"
                >
                  {review.restaurants.name}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 md:h-4 md:w-4 ${
                          i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs md:text-sm text-gray-500">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {review.title && (
              <h4 className="font-medium mb-1 line-clamp-1 text-sm md:text-base text-gradient">
                {review.title}
              </h4>
            )}

            {review.content && (
              <p className="text-gray-700 text-xs md:text-sm mb-2 line-clamp-2">
                {review.content}
              </p>
            )}

            {/* Review Photos Preview */}
            {review.photos && review.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-1 mb-2">
                {review.photos.slice(0, 2).map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Review photo ${index + 1}`}
                    className="w-full h-16 object-cover rounded-md"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ))}
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                {review.photos?.length > 0 && (
                  <Badge variant="outline" className="text-xs">
                    <Image className="h-3 w-3 mr-1" />
                    {review.photos.length}
                  </Badge>
                )}
                {review.tiktok_url && (
                  <Badge variant="outline" className="text-xs">
                    <Video className="h-3 w-3 mr-1" />
                    TikTok
                  </Badge>
                )}
                {review.restaurants.cuisine_type && (
                  <Badge variant="outline" className="text-xs">
                    {formatCuisineTypes(review.restaurants.cuisine_type)}
                  </Badge>
                )}
                {review.restaurants.price_range && (
                  <Badge variant="outline" className="text-xs">
                    {formatPriceRange(review.restaurants.price_range)}
                  </Badge>
                )}
                <span className="flex items-center gap-1 text-xs text-gradient font-medium">
                  ❤️ {review.likes_count || 0}
                </span>
              </div>
              <Link to={`/restaurant/${review.restaurants.id}`}>
                <Badge className="text-xs bg-green-600 hover:bg-green-700 cursor-pointer">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  View
                </Badge>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReviewCard;
