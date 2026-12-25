
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AnalyticsData {
  date: string;
  views: number;
  profile_visits: number;
  menu_views: number;
  contact_clicks: number;
  website_clicks: number;
  phone_clicks: number;
  direction_clicks: number;
}

export const useAnalytics = (restaurantId: string, days: number = 30) => {
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (restaurantId) {
      fetchAnalytics();
    }
  }, [restaurantId, days]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - days);

      const { data: analyticsData, error } = await supabase
        .from('spot_analytics')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0])
        .order('date', { ascending: true });

      if (error) throw error;

      // Fill in missing dates with zero values
      const filledData: AnalyticsData[] = [];
      for (let i = 0; i < days; i++) {
        const currentDate = new Date();
        currentDate.setDate(endDate.getDate() - (days - 1 - i));
        const dateString = currentDate.toISOString().split('T')[0];
        
        const existingData = analyticsData?.find(d => d.date === dateString);
        filledData.push({
          date: dateString,
          views: existingData?.views || 0,
          profile_visits: existingData?.profile_visits || 0,
          menu_views: existingData?.menu_views || 0,
          contact_clicks: existingData?.contact_clicks || 0,
          website_clicks: existingData?.website_clicks || 0,
          phone_clicks: existingData?.phone_clicks || 0,
          direction_clicks: existingData?.direction_clicks || 0,
        });
      }

      setData(filledData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const trackView = async (activityType: string = 'views') => {
    try {
      await supabase.rpc('track_restaurant_view', {
        restaurant_uuid: restaurantId,
        activity_type: activityType
      });
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  };

  return {
    data,
    loading,
    error,
    trackView,
    refetch: fetchAnalytics
  };
};
