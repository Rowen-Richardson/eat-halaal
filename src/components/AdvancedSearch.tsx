import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Search, X, Filter } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface SearchFilters {
  searchTerm: string;
  city: string;
  cuisineType: string;
  restaurantType: string;
  priceRange: string;
  isVerified: boolean;
  minRating: number;
  showClaimableOnly?: boolean;
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void;
  initialFilters?: Partial<SearchFilters>;
}

const AdvancedSearch = ({ onSearch, initialFilters = {} }: AdvancedSearchProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    searchTerm: '',
    city: '',
    cuisineType: '',
    restaurantType: '',
    priceRange: '',
    isVerified: false,
    minRating: 0,
    showClaimableOnly: false,
    ...initialFilters
  });

  const cuisineTypes = [
    'Indian', 'Pakistani', 'Middle Eastern', 'Turkish', 'Malaysian', 
    'African', 'Mediterranean', 'Fast Food', 'Italian', 'Chinese'
  ];

  const restaurantTypes = [
    'casual_dining', 'fast_food', 'fine_dining', 'takeaway', 
    'cafe', 'bakery', 'food_truck'
  ];

  const priceRanges = ['R', 'RR', 'RRR', 'RRRR'];

  const cities = [
    'Cape Town', 'Johannesburg', 'Durban', 'Pretoria', 'Port Elizabeth',
    'Bloemfontein', 'East London', 'Pietermaritzburg', 'Kimberley', 'Polokwane'
  ];

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    onSearch(filters);
  };

  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      searchTerm: '',
      city: '',
      cuisineType: '',
      restaurantType: '',
      priceRange: '',
      isVerified: false,
      minRating: 0,
      showClaimableOnly: false
    };
    setFilters(clearedFilters);
    onSearch(clearedFilters);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.searchTerm) count++;
    if (filters.city) count++;
    if (filters.cuisineType) count++;
    if (filters.restaurantType) count++;
    if (filters.priceRange) count++;
    if (filters.isVerified) count++;
    if (filters.minRating > 0) count++;
    if (filters.showClaimableOnly) count++;
    return count;
  };

  const formatRestaurantType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <Card>
      <CardHeader>
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Advanced Search
                {getActiveFiltersCount() > 0 && (
                  <Badge variant="secondary">
                    {getActiveFiltersCount()} active
                  </Badge>
                )}
              </CardTitle>
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-4 space-y-4">
              {/* Search Term */}
              <div>
                <Label htmlFor="search">Search Restaurants</Label>
                <Input
                  id="search"
                  placeholder="Restaurant name, cuisine, or dish..."
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                />
              </div>

              {/* Location */}
              <div>
                <Label htmlFor="city">City</Label>
                <Select value={filters.city} onValueChange={(value) => handleFilterChange('city', value === 'all_cities' ? '' : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_cities">All Cities</SelectItem>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Cuisine Type */}
              <div>
                <Label htmlFor="cuisine">Cuisine Type</Label>
                <Select value={filters.cuisineType} onValueChange={(value) => handleFilterChange('cuisineType', value === 'all_cuisines' ? '' : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select cuisine" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_cuisines">All Cuisines</SelectItem>
                    {cuisineTypes.map(cuisine => (
                      <SelectItem key={cuisine} value={cuisine}>{cuisine}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Restaurant Type */}
              <div>
                <Label htmlFor="type">Restaurant Type</Label>
                <Select value={filters.restaurantType} onValueChange={(value) => handleFilterChange('restaurantType', value === 'all_types' ? '' : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_types">All Types</SelectItem>
                    {restaurantTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {formatRestaurantType(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div>
                <Label htmlFor="price">Price Range</Label>
                <Select value={filters.priceRange} onValueChange={(value) => handleFilterChange('priceRange', value === 'any_price' ? '' : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select price range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any_price">Any Price</SelectItem>
                    {priceRanges.map(price => (
                      <SelectItem key={price} value={price}>
                        {price} - {price === 'R' ? 'Budget (R0-R50)' : price === 'RR' ? 'Mid-range (R50-R150)' : price === 'RRR' ? 'Upscale (R150-R300)' : 'Fine Dining (R300+)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Rating */}
              <div>
                <Label htmlFor="rating">Minimum Rating</Label>
                <Select value={filters.minRating.toString()} onValueChange={(value) => handleFilterChange('minRating', value === 'any_rating' ? 0 : parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any_rating">Any Rating</SelectItem>
                    <SelectItem value="3">3+ Stars</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="5">5 Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="verified"
                    checked={filters.isVerified}
                    onCheckedChange={(checked) => handleFilterChange('isVerified', checked)}
                  />
                  <Label htmlFor="verified">Verified Restaurants Only</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="claimable"
                    checked={filters.showClaimableOnly}
                    onCheckedChange={(checked) => handleFilterChange('showClaimableOnly', checked)}
                  />
                  <Label htmlFor="claimable">Show Claimable Restaurants Only</Label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSearch} className="flex-1">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
                <Button onClick={clearFilters} variant="outline">
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </CardHeader>
    </Card>
  );
};

export default AdvancedSearch;
