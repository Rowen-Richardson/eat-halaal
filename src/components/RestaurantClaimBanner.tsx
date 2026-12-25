
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface RestaurantClaimBannerProps {
  restaurantId: string;
  restaurantName: string;
  isOwnerVerified?: boolean;
}

const RestaurantClaimBanner = ({ 
  restaurantId, 
  restaurantName, 
  isOwnerVerified = false 
}: RestaurantClaimBannerProps) => {
  const [hasApprovedClaim, setHasApprovedClaim] = useState(false);
  const [certificationInfo, setCertificationInfo] = useState<{
    body: string;
    expiryDate: string;
  } | null>(null);

  useEffect(() => {
    const checkApprovedClaim = async () => {
      try {
        const { data: claims, error } = await supabase
          .from('claims')
          .select('status, halaal_certificate_expiry_date')
          .eq('restaurant_id', restaurantId)
          .eq('status', 'approved')
          .single();

        if (!error && claims) {
          setHasApprovedClaim(true);
          
          // Get restaurant info for certification body
          const { data: restaurant } = await supabase
            .from('spots')
            .select('halaal_certificate_expiry_date')
            .eq('id', restaurantId)
            .single();

          if (restaurant && restaurant.halaal_certificate_expiry_date) {
            setCertificationInfo({
              body: 'SANHA', // Default to SANHA, could be made dynamic
              expiryDate: restaurant.halaal_certificate_expiry_date
            });
          }
        }
      } catch (error) {
        console.error('Error checking claim status:', error);
      }
    };

    checkApprovedClaim();
  }, [restaurantId]);

  if (hasApprovedClaim && certificationInfo) {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium text-green-900">Halaal Certification</p>
              <p className="text-sm text-green-700">
                Verified by {certificationInfo.body}
              </p>
              <p className="text-sm text-green-700">
                Certificate valid until: {new Date(certificationInfo.expiryDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isOwnerVerified) {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium text-green-900">Verified Restaurant</p>
              <p className="text-sm text-green-700">This restaurant has been verified by the owner</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">Are you the owner of {restaurantName}?</p>
              <p className="text-sm text-blue-700">Claim your restaurant to manage your listing and unlock premium features</p>
            </div>
          </div>
          <Link to={`/claim-restaurant/${restaurantId}`}>
            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Claim Restaurant
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantClaimBanner;
