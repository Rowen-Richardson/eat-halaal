import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Users, Star, MessageSquare, DollarSign } from 'lucide-react';
interface StatsSectionProps {
  analyticsLoading: boolean;
  getTotalViews: () => number;
  getTotalEngagement: () => number;
  restaurant: {
    average_rating?: number;
    total_reviews?: number;
  } | null;
}
const StatsSection = ({
  analyticsLoading,
  getTotalViews,
  getTotalEngagement,
  restaurant
}: StatsSectionProps) => {
  const stats = [{
    label: 'Total Views',
    value: analyticsLoading ? '...' : getTotalViews().toLocaleString(),
    icon: Eye,
    iconColor: 'text-green-600'
  }, {
    label: 'Profile Visits',
    value: analyticsLoading ? '...' : getTotalEngagement().toLocaleString(),
    icon: Users,
    iconColor: 'text-blue-600'
  }, {
    label: 'Average Rating',
    value: restaurant?.average_rating || 0,
    icon: Star,
    iconColor: 'text-yellow-400'
  }, {
    label: 'Total Reviews',
    value: restaurant?.total_reviews || 0,
    icon: MessageSquare,
    iconColor: 'text-purple-600'
  }, {
    label: 'This Month',
    value: 'R1,250',
    subtext: 'Revenue',
    icon: DollarSign,
    iconColor: 'text-green-500'
  }];
  return <div className="overflow-x-auto">
      <div className="flex gap-6 pb-4 min-w-max px-0 mx-[50px]">
        {stats.map((stat, index) => <Card key={index} className="min-w-[200px] flex-shrink-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {stat.subtext && <p className="text-xs text-gray-500">{stat.subtext}</p>}
                </div>
                <stat.icon className={`h-8 w-8 ${stat.iconColor}`} />
              </div>
            </CardContent>
          </Card>)}
      </div>
    </div>;
};
export default StatsSection;