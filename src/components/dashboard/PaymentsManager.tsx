
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Crown, Zap } from 'lucide-react';

interface PaymentsManagerProps {
  restaurant: any;
  subscription: any;
}

const PaymentsManager = ({ restaurant, subscription }: PaymentsManagerProps) => {
  const currentTier = restaurant.subscription_tier || 'basic';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-green-600" />
            Current Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold capitalize">{currentTier} Plan</h3>
              <p className="text-gray-600">
                {currentTier === 'basic' && 'Menu management for up to 10 items per category'}
                {currentTier === 'sizzlin' && 'Unlimited menu items + advanced analytics'}
                {currentTier === 'super_hot' && 'All features + API access + white label'}
              </p>
            </div>
            <Badge variant="secondary" className="capitalize">
              {currentTier}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <Zap className="h-5 w-5" />
              Sizzlin Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-2xl font-bold">R299/month</p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Unlimited menu items</li>
                <li>• Advanced analytics</li>
                <li>• Customer messaging</li>
                <li>• Priority support</li>
              </ul>
              {currentTier !== 'sizzlin' && (
                <Button className="w-full bg-orange-600 hover:bg-orange-700">
                  Upgrade to Sizzlin
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <Crown className="h-5 w-5" />
              Super Hot Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-2xl font-bold">R599/month</p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• All Sizzlin features</li>
                <li>• API access</li>
                <li>• White label options</li>
                <li>• Regional promotions</li>
              </ul>
              {currentTier !== 'super_hot' && (
                <Button className="w-full bg-red-600 hover:bg-red-700">
                  Upgrade to Super Hot
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentsManager;
