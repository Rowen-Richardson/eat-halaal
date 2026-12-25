
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Star, Reply } from 'lucide-react';

interface ReviewsManagerProps {
  restaurant: any;
}

const ReviewsManager = ({ restaurant }: ReviewsManagerProps) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Customer Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Reviews Yet</h3>
            <p className="text-gray-600 mb-6">
              Customer reviews will appear here once your restaurant receives them
            </p>
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 text-yellow-500" />
                <span className="text-lg font-semibold">{restaurant.average_rating || 0}</span>
              </div>
              <Badge variant="outline">{restaurant.total_reviews || 0} Reviews</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewsManager;
