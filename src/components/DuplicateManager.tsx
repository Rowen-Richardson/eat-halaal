import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, Merge, AlertTriangle, Star, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';
  price_range: string;
  average_rating: number;
  total_reviews: number;
  is_verified: boolean;
  is_halaal_certified: boolean;
  created_at: string;
}

interface DuplicateGroup {
  restaurants: Restaurant[];
  similarity: 'exact' | 'similar';
}

const DuplicateManager = () => {
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedForDeletion, setSelectedForDeletion] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    findDuplicates();
  }, []);

  const levenshteinDistance = (str1: string, str2: string): number => {
    if (str1.length === 0) return str2.length;
    if (str2.length === 0) return str1.length;

    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) {
      matrix[0][i] = i;
    }
    
    for (let j = 0; j <= str2.length; j++) {
      matrix[j][0] = j;
    }
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        if (str1[i - 1] === str2[j - 1]) {
          matrix[j][i] = matrix[j - 1][i - 1];
        } else {
          matrix[j][i] = Math.min(
            matrix[j - 1][i - 1] + 1,
            matrix[j][i - 1] + 1,
            matrix[j - 1][i] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  const findDuplicates = async () => {
    try {
      setLoading(true);
      console.log('Finding duplicates...');
      
      const { data: restaurants, error } = await supabase
        .from('spots')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      if (error) throw error;

      console.log('Loaded restaurants for duplicate check:', restaurants?.length || 0);

      const groups: DuplicateGroup[] = [];
      const processed = new Set<string>();

      restaurants?.forEach((restaurant, index) => {
        if (processed.has(restaurant.id)) return;

        const duplicates = restaurants.slice(index + 1).filter(other => {
          if (processed.has(other.id)) return false;

          const nameNorm = restaurant.name.toLowerCase().trim().replace(/[^\w\s]/g, '');
          const otherNameNorm = other.name.toLowerCase().trim().replace(/[^\w\s]/g, '');
          const addressNorm = restaurant.address.toLowerCase().trim().replace(/[^\w\s]/g, '');
          const otherAddressNorm = other.address.toLowerCase().trim().replace(/[^\w\s]/g, '');
          
          const cityMatch = restaurant.city.toLowerCase().trim() === other.city.toLowerCase().trim();
          const provinceMatch = restaurant.province.toLowerCase().trim() === other.province.toLowerCase().trim();

          // Exact matches
          const exactNameMatch = nameNorm === otherNameNorm;
          const exactAddressMatch = addressNorm === otherAddressNorm;

          // Similar matches
          const nameDistance = levenshteinDistance(nameNorm, otherNameNorm);
          const addressDistance = levenshteinDistance(addressNorm, otherAddressNorm);
          const nameThreshold = Math.max(2, Math.floor(Math.min(nameNorm.length, otherNameNorm.length) * 0.3));
          const addressThreshold = Math.max(3, Math.floor(Math.min(addressNorm.length, otherAddressNorm.length) * 0.4));

          const similarName = nameDistance <= nameThreshold || nameNorm.includes(otherNameNorm) || otherNameNorm.includes(nameNorm);
          const similarAddress = addressDistance <= addressThreshold;

          console.log('Comparing:', {
            restaurant1: { name: nameNorm, address: addressNorm },
            restaurant2: { name: otherNameNorm, address: otherAddressNorm },
            nameDistance,
            addressDistance,
            nameThreshold,
            addressThreshold,
            matches: {
              exactName: exactNameMatch,
              exactAddress: exactAddressMatch,
              similarName,
              similarAddress,
              city: cityMatch,
              province: provinceMatch
            }
          });

          return cityMatch && provinceMatch && (
            (exactNameMatch && exactAddressMatch) ||
            (exactAddressMatch && similarName) ||
            (exactNameMatch && similarAddress)
          );
        });

        if (duplicates.length > 0) {
          const group: DuplicateGroup = {
            restaurants: [restaurant, ...duplicates],
            similarity: 'exact'
          };
          groups.push(group);
          
          console.log('Found duplicate group:', group);
          
          // Mark all as processed
          processed.add(restaurant.id);
          duplicates.forEach(dup => processed.add(dup.id));
        }
      });

      console.log('Total duplicate groups found:', groups.length);
      setDuplicateGroups(groups);
    } catch (error) {
      console.error('Error finding duplicates:', error);
      toast.error('Error finding duplicate restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (restaurantId: string) => {
    try {
      const { error } = await supabase
        .from('spots')
        .update({ is_active: false })
        .eq('id', restaurantId);

      if (error) throw error;

      toast.success('Restaurant removed successfully');
      findDuplicates(); // Refresh the list
      setShowDeleteDialog(false);
      setSelectedForDeletion(null);
    } catch (error) {
      console.error('Error deleting restaurant:', error);
      toast.error('Error removing restaurant');
    }
  };

  const formatRestaurantType = (type: string) => {
    const typeMap: Record<string, string> = {
      'casual_dining': 'Casual Dining',
      'fast_food': 'Fast Food',
      'fine_dining': 'Fine Dining',
      'takeaway': 'Takeaway',
      'cafe': 'Cafe',
      'bakery': 'Bakery',
      'food_truck': 'Food Truck'
    };
    return typeMap[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Duplicate Restaurant Manager</h2>
        <Button onClick={findDuplicates} variant="outline">
          Refresh Scan
        </Button>
      </div>

      {duplicateGroups.length === 0 ? (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            No duplicate restaurants found. Great job keeping the database clean!
          </AlertDescription>
        </Alert>
      ) : (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Found {duplicateGroups.length} duplicate group(s) that need attention.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        {duplicateGroups.map((group, groupIndex) => (
          <Card key={groupIndex} className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                Duplicate Group #{groupIndex + 1}
                <Badge variant="destructive">{group.similarity} match</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.restaurants.map((restaurant) => (
                  <Card key={restaurant.id} className="border">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                          <div className="flex items-center gap-2">
                            {restaurant.is_verified && (
                              <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                            )}
                            {restaurant.is_halaal_certified && (
                              <Badge className="bg-green-100 text-green-800">Halaal</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{restaurant.average_rating.toFixed(1)}</span>
                          <span className="text-gray-500">({restaurant.total_reviews} reviews)</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{restaurant.address}, {restaurant.city}, {restaurant.province}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{restaurant.cuisine_type}</Badge>
                          <Badge variant="outline">{formatRestaurantType(restaurant.restaurant_type)}</Badge>
                          {restaurant.price_range && (
                            <Badge variant="outline">{restaurant.price_range}</Badge>
                          )}
                        </div>

                        <div className="text-xs text-gray-500">
                          Created: {new Date(restaurant.created_at).toLocaleDateString()}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedForDeletion(restaurant.id);
                              setShowDeleteDialog(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Restaurant Removal</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this restaurant? This action will mark it as inactive 
              and hide it from public view. This action can be reversed by an admin.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setSelectedForDeletion(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedForDeletion && handleDelete(selectedForDeletion)}
            >
              Remove Restaurant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DuplicateManager;
