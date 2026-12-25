
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Eye, Users } from 'lucide-react';

interface AnalyticsManagerProps {
  restaurant: any;
  analyticsData: any[];
  hasFeature: (feature: string) => boolean;
}

const AnalyticsManager = ({ restaurant, analyticsData, hasFeature }: AnalyticsManagerProps) => {
  const totalViews = analyticsData?.reduce((sum, day) => sum + (day.views || 0), 0) || 0;
  const totalProfileVisits = analyticsData?.reduce((sum, day) => sum + (day.profile_visits || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">{totalViews}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Profile Visits</p>
                <p className="text-2xl font-bold">{totalProfileVisits}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Growth Rate</p>
                <p className="text-2xl font-bold">+12%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Analytics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!hasFeature('hasAdvancedAnalytics') ? (
            <div className="text-center py-12">
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced Analytics</h3>
              <p className="text-gray-600 mb-6">
                Upgrade to access detailed analytics including visitor trends, peak hours, and more insights
              </p>
              <Badge variant="outline">Available in Sizzlin & Super Hot plans</Badge>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">Advanced analytics features will be displayed here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsManager;
