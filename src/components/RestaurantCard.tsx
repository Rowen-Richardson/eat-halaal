
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Shield, CheckCircle } from 'lucide-react';
import { formatCuisineTypes, getHalaalStatus } from '@/utils/formatters';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  website: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  certification_body?: string;
  halaal_certificate_url?: string;
  image_url?: string;
}

interface RestaurantCardProps {
  spot: Restaurant;
  onFavoriteClick?: (restaurantId: string) => void;
  isFavorite?: boolean;
  showClaimButton?: boolean;
  onClaimClick?: (restaurantId: string) => void;
}

const RestaurantCard = ({ restaurant, onFavoriteClick, isFavorite, showClaimButton, onClaimClick }: RestaurantCardProps) => {
  const getPlaceholderImage = (restaurantId: string) => {
    // Food and restaurant related placeholder images
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5', // restaurant interior
      'photo-1517248135467-4c7edcad34c4', // restaurant dining
      'photo-1414235077428-338989a2e8c0', // restaurant food
      'photo-1424847651672-bf20a4b0982b', // food plating
      'photo-1559339352-11d035aa65de', // restaurant kitchen
      'photo-1565299624946-b28f40a0ca4b', // food dishes
      'photo-1504674900247-0877df9cc836', // food photography
      'photo-1606787366850-de6330128bfc' // halal food
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=400&h=300&fit=crop`;
  };

  const halaalStatus = getHalaalStatus(restaurant);

  const handleClaimClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onClaimClick) {
      onClaimClick(spot.id);
    }
  };

  const cardContent = (
    <Card className="hover:shadow-lg transition-shadow h-full border-green-100">
        <div className="relative">
          <img 
            src={spot.image_url || getPlaceholderImage(spot.id)}
            alt={spot.name}
            className="aspect-video w-full object-cover rounded-t-lg"
          />
          <div className="absolute top-3 right-3 flex flex-col gap-1">
            {halaalStatus.isHalaal && (
              <Badge className={halaalStatus.badgeClass}>
                <Shield className="h-3 w-3 mr-1" />
                {halaalStatus.badgeText}
              </Badge>
            )}
            {spot.is_verified && (
              <Badge className="bg-blue-100 text-blue-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        </div>
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
              {spot.name}
            </h3>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
              <span className="text-sm font-medium">{spot.average_rating.toFixed(1)}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1 mb-3">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">{spot.city}, {spot.province}</span>
          </div>
          
          <Badge variant="secondary" className="mb-3 bg-green-100 text-green-800">
            {formatCuisineTypes(spot.cuisine_type)}
          </Badge>
          
          <p className="text-sm text-gray-600 line-clamp-2">
            {spot.description}
          </p>
          
          <div className="mt-3 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              {spot.total_reviews} reviews
            </div>
            {showClaimButton && (
              <Button 
                onClick={handleClaimClick}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Claim
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
  );

  return showClaimButton ? (
    <div>{cardContent}</div>
  ) : (
    <Link to={`/restaurant/${spot.id}`}>{cardContent}</Link>
  );
};

export default RestaurantCard;
