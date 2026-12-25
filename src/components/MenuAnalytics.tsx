import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, Eye, Flame, Clock } from 'lucide-react';

interface MenuAnalyticsProps {
  restaurantId: string;
}

interface MenuItemStats {
  id: string;
  name: string;
  category: string;
  price: number;
  view_count: number;
  spice_level: string;
  is_available: boolean;
}

const MenuAnalytics = ({ restaurantId }: MenuAnalyticsProps) => {
  const [menuItems, setMenuItems] = useState<MenuItemStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    fetchMenuAnalytics();
  }, [restaurantId]);

  const fetchMenuAnalytics = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('view_count', { ascending: false });

      if (error) throw error;

      setMenuItems(data || []);
      const total = (data || []).reduce((sum, item) => sum + (item.view_count || 0), 0);
      setTotalViews(total);
    } catch (error) {
      console.error('Error fetching menu analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSpiceLevelColor = (level: string) => {
    switch (level) {
      case 'mild': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hot': return 'bg-orange-100 text-orange-800';
      case 'very_hot': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSpiceLevelIcon = (level: string) => {
    switch (level) {
      case 'mild': return '🌿';
      case 'medium': return '🌶️';
      case 'hot': return '🔥';
      case 'very_hot': return '🌋';
      default: return '';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Menu Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const topPerformers = menuItems.slice(0, 3);
  const maxViews = Math.max(...menuItems.map(item => item.view_count || 0), 1);

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-xl font-bold">{totalViews.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Total Items</p>
                <p className="text-xl font-bold">{menuItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Available</p>
                <p className="text-xl font-bold">
                  {menuItems.filter(item => item.is_available).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Views</p>
                <p className="text-xl font-bold">
                  {menuItems.length > 0 ? Math.round(totalViews / menuItems.length) : 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Top Performing Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topPerformers.length > 0 ? (
            <div className="space-y-4">
              {topPerformers.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-800 rounded-full font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium">{item.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{item.category}</Badge>
                        {item.spice_level && (
                          <Badge className={`text-xs ${getSpiceLevelColor(item.spice_level)}`}>
                            {getSpiceLevelIcon(item.spice_level)} {item.spice_level}
                          </Badge>
                        )}
                        <span className="text-sm text-gray-600">R{item.price}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{item.view_count}</div>
                    <div className="text-sm text-gray-500">views</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No menu items yet. Add some items to see analytics!</p>
          )}
        </CardContent>
      </Card>

      {/* All Items with Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Menu Item Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {menuItems.map((item) => (
              <div key={item.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{item.category}</Badge>
                      {item.spice_level && (
                        <Badge className={`text-xs ${getSpiceLevelColor(item.spice_level)}`}>
                          {getSpiceLevelIcon(item.spice_level)} {item.spice_level}
                        </Badge>
                      )}
                      <Badge variant={item.is_available ? "default" : "secondary"} className="text-xs">
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{item.view_count || 0}</div>
                    <div className="text-sm text-gray-500">views</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Performance</span>
                    <span>{Math.round(((item.view_count || 0) / maxViews) * 100)}%</span>
                  </div>
                  <Progress 
                    value={((item.view_count || 0) / maxViews) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MenuAnalytics;
