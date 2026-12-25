
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, DollarSign, Eye, MousePointer, TrendingUp } from 'lucide-react';
import Header from '@/components/Header';
import { toast } from 'sonner';

interface Promotion {
  id: string;
  title: string;
  description: string;
  target_region: string;
  start_date: string;
  end_date: string;
  budget: number;
  status: string;
  created_at: string;
}

interface PromotionAnalytics {
  views: number;
  clicks: number;
  conversions: number;
  date: string;
}

const PromotionsManager = () => {
  const { user } = useAuth();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [analytics, setAnalytics] = useState<Record<string, PromotionAnalytics[]>>({});
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPromotion, setNewPromotion] = useState({
    title: '',
    description: '',
    target_region: '',
    start_date: '',
    end_date: '',
    budget: ''
  });

  useEffect(() => {
    if (user?.id) {
      fetchRestaurantId();
    }
  }, [user]);

  useEffect(() => {
    if (restaurantId) {
      fetchPromotions();
    }
  }, [restaurantId]);

  const fetchRestaurantId = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data: restaurantData, error } = await supabase
        .from('spots_with_verification')
        .select('id')
        .eq('claimed_by', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching spot:', error);
        toast.error('Failed to load restaurant data');
        setLoading(false);
        return;
      }

      if (restaurantData?.id) {
        setRestaurantId(restaurantData.id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching restaurant ID:', error);
      toast.error('Failed to load restaurant data');
      setLoading(false);
    }
  };

  const fetchPromotions = async () => {
    if (!restaurantId) return;

    try {
      const { data: promotionsData, error } = await supabase
        .from('promotions')
        .select('*')
        .eq('spot_id', restaurantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching promotions:', error);
        toast.error('Failed to load promotions');
        setLoading(false);
        return;
      }

      if (promotionsData) {
        setPromotions(promotionsData);
        
        // Fetch analytics for each promotion
        const analyticsPromises = promotionsData.map(async (promotion) => {
          const { data: analyticsData } = await supabase
            .from('promotion_analytics')
            .select('*')
            .eq('promotion_id', promotion.id)
            .order('date', { ascending: false })
            .limit(7);
          
          return { promotionId: promotion.id, analytics: analyticsData || [] };
        });

        const analyticsResults = await Promise.all(analyticsPromises);
        const analyticsMap: Record<string, PromotionAnalytics[]> = {};
        
        analyticsResults.forEach(({ promotionId, analytics }) => {
          analyticsMap[promotionId] = analytics;
        });
        
        setAnalytics(analyticsMap);
      }
    } catch (error) {
      console.error('Error fetching promotions:', error);
      toast.error('Failed to load promotions');
    } finally {
      setLoading(false);
    }
  };

  const createPromotion = async () => {
    if (!newPromotion.title || !newPromotion.start_date || !newPromotion.end_date) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!restaurantId) {
      toast.error('No restaurant found for this user');
      return;
    }

    try {
      const { error } = await supabase
        .from('promotions')
        .insert({
          spot_id: restaurantId,
          title: newPromotion.title,
          description: newPromotion.description,
          target_region: newPromotion.target_region,
          start_date: newPromotion.start_date,
          end_date: newPromotion.end_date,
          budget: parseFloat(newPromotion.budget) || null,
          status: 'draft'
        });

      if (error) throw error;

      toast.success('Promotion created successfully!');
      setShowCreateForm(false);
      setNewPromotion({
        title: '',
        description: '',
        target_region: '',
        start_date: '',
        end_date: '',
        budget: ''
      });
      fetchPromotions();
    } catch (error) {
      console.error('Error creating promotion:', error);
      toast.error('Failed to create promotion');
    }
  };

  const updatePromotionStatus = async (promotionId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('promotions')
        .update({ status })
        .eq('id', promotionId);

      if (error) throw error;
      
      toast.success(`Promotion ${status} successfully!`);
      fetchPromotions();
    } catch (error) {
      console.error('Error updating promotion status:', error);
      toast.error('Failed to update promotion status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to manage promotions</h2>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurantId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No restaurant found</h2>
            <p className="text-gray-600">You need to have a restaurant registered to manage promotions.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Promotions Manager</h1>
          <Button onClick={() => setShowCreateForm(true)}>
            Create New Promotion
          </Button>
        </div>

        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Promotion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <Input
                    value={newPromotion.title}
                    onChange={(e) => setNewPromotion({ ...newPromotion, title: e.target.value })}
                    placeholder="Enter promotion title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Region
                  </label>
                  <Select
                    value={newPromotion.target_region}
                    onValueChange={(value) => setNewPromotion({ ...newPromotion, target_region: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select target region" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cape-town">Cape Town</SelectItem>
                      <SelectItem value="johannesburg">Johannesburg</SelectItem>
                      <SelectItem value="durban">Durban</SelectItem>
                      <SelectItem value="pretoria">Pretoria</SelectItem>
                      <SelectItem value="national">National</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <Textarea
                  value={newPromotion.description}
                  onChange={(e) => setNewPromotion({ ...newPromotion, description: e.target.value })}
                  placeholder="Enter promotion description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <Input
                    type="datetime-local"
                    value={newPromotion.start_date}
                    onChange={(e) => setNewPromotion({ ...newPromotion, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <Input
                    type="datetime-local"
                    value={newPromotion.end_date}
                    onChange={(e) => setNewPromotion({ ...newPromotion, end_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget (R)
                  </label>
                  <Input
                    type="number"
                    value={newPromotion.budget}
                    onChange={(e) => setNewPromotion({ ...newPromotion, budget: e.target.value })}
                    placeholder="Enter budget amount"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={createPromotion}>Create Promotion</Button>
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-6">
          {promotions.length > 0 ? (
            promotions.map((promotion) => {
              const promotionAnalytics = analytics[promotion.id] || [];
              const totalViews = promotionAnalytics.reduce((sum, day) => sum + day.views, 0);
              const totalClicks = promotionAnalytics.reduce((sum, day) => sum + day.clicks, 0);
              const totalConversions = promotionAnalytics.reduce((sum, day) => sum + day.conversions, 0);

              return (
                <Card key={promotion.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{promotion.title}</CardTitle>
                        <p className="text-gray-600 mt-1">{promotion.description}</p>
                      </div>
                      <Badge className={getStatusColor(promotion.status)}>
                        {promotion.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {promotion.target_region || 'No region set'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {new Date(promotion.start_date).toLocaleDateString()} - {new Date(promotion.end_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          Budget: R{promotion.budget || 'Not set'}
                        </span>
                      </div>
                    </div>

                    {promotionAnalytics.length > 0 && (
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <Eye className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                          <p className="text-sm text-gray-600">Views</p>
                          <p className="text-lg font-semibold text-blue-600">{totalViews}</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <MousePointer className="h-5 w-5 text-green-600 mx-auto mb-1" />
                          <p className="text-sm text-gray-600">Clicks</p>
                          <p className="text-lg font-semibold text-green-600">{totalClicks}</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <TrendingUp className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                          <p className="text-sm text-gray-600">Conversions</p>
                          <p className="text-lg font-semibold text-purple-600">{totalConversions}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      {promotion.status === 'draft' && (
                        <Button 
                          size="sm" 
                          onClick={() => updatePromotionStatus(promotion.id, 'active')}
                        >
                          Launch
                        </Button>
                      )}
                      {promotion.status === 'active' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updatePromotionStatus(promotion.id, 'paused')}
                        >
                          Pause
                        </Button>
                      )}
                      {promotion.status === 'paused' && (
                        <Button 
                          size="sm"
                          onClick={() => updatePromotionStatus(promotion.id, 'active')}
                        >
                          Resume
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No promotions yet</h3>
                <p className="text-gray-600 mb-4">Create your first promotion to start reaching more customers!</p>
                <Button onClick={() => setShowCreateForm(true)}>
                  Create Your First Promotion
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromotionsManager;
