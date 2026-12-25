
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Mail, Globe, Shield, CheckCircle, Clock } from 'lucide-react';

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
  opening_hours: any;
  listing_status?: string;
  claimed_by?: string;
  halaal_certificate_expiry_date?: string;
}

interface OverviewTabProps {
  spot: Restaurant;
}

const OverviewTab = ({ restaurant }: OverviewTabProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {spot.is_halaal_certified && (
              <Badge className="bg-green-500 text-white">
                <Shield className="h-3 w-3 mr-1" />
                Halaal Certified
              </Badge>
            )}
            {spot.is_verified && (
              <Badge className="bg-blue-500 text-white">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            )}
            <Badge variant="secondary">{spot.cuisine_type}</Badge>
            <Badge variant="outline">{spot.restaurant_type}</Badge>
          </div>
          
          <p className="text-gray-700">{spot.description}</p>
          
          <Separator />
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-600" />
              <span>{spot.address}, {spot.city}, {spot.province}</span>
            </div>
            
            {spot.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-600" />
                <span>{spot.phone}</span>
              </div>
            )}
            
            {spot.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-600" />
                <span>{spot.email}</span>
              </div>
            )}
            
            {spot.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-gray-600" />
                <a href={spot.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  Visit Website
                </a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{spot.average_rating.toFixed(1)}</div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{spot.total_reviews}</div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewTab;
