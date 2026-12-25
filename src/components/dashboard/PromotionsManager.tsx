
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Megaphone, Plus, Eye, TrendingUp } from 'lucide-react';

interface PromotionsManagerProps {
  restaurant: any;
}

const PromotionsManager = ({ restaurant }: PromotionsManagerProps) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-orange-600" />
            Promotions Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Megaphone className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Your First Promotion</h3>
            <p className="text-gray-600 mb-6">
              Boost your restaurant's visibility with targeted promotions
            </p>
            <Button className="bg-orange-600 hover:bg-orange-700">
              <Plus className="h-4 w-4 mr-2" />
              Create Promotion
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PromotionsManager;
