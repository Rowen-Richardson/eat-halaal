
// Utility functions for formatting display values
export const formatCuisineTypes = (cuisineTypes: string | string[] | null): string => {
  if (!cuisineTypes) return '';
  
  if (typeof cuisineTypes === 'string') {
    try {
      // Try to parse JSON string
      const parsed = JSON.parse(cuisineTypes);
      if (Array.isArray(parsed)) {
        return parsed.join(', ');
      }
      return cuisineTypes;
    } catch {
      // If not JSON, return as is
      return cuisineTypes;
    }
  }
  
  if (Array.isArray(cuisineTypes)) {
    return cuisineTypes.join(', ');
  }
  
  return '';
};

export const formatPriceRange = (priceRange: string | null): string => {
  if (!priceRange) return '';
  
  const priceRangeMap: { [key: string]: string } = {
    'budget': 'Budget',
    'mid_range': 'Mid Range',
    'upscale': 'Upscale',
    'fine_dining': 'Fine Dining'
  };
  
  return priceRangeMap[priceRange] || priceRange;
};

export const formatRestaurantType = (type: string | null): string => {
  if (!type) return '';
  
  const typeMap: { [key: string]: string } = {
    'casual_dining': 'Casual Dining',
    'fast_food': 'Fast Food',
    'fine_dining': 'Fine Dining',
    'takeaway': 'Takeaway',
    'cafe': 'Café',
    'bakery': 'Bakery',
    'food_truck': 'Food Truck'
  };
  
  return typeMap[type] || type;
};

export const getHalaalStatus = (restaurant: any): { isHalaal: boolean; badgeText: string; badgeClass: string } => {
  // Check if restaurant is community verified
  if (restaurant.certification_body === 'Community Verified' || 
      (restaurant.halaal_certificate_url === null && restaurant.is_halaal_certified)) {
    return {
      isHalaal: true,
      badgeText: 'Community Verified',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200'
    };
  }
  
  // Check if restaurant has formal halaal certification
  if (restaurant.is_halaal_certified && restaurant.halaal_certificate_url) {
    return {
      isHalaal: true,
      badgeText: 'Halaal Certified',
      badgeClass: 'bg-green-100 text-green-800 border-green-200'
    };
  }
  
  return {
    isHalaal: false,
    badgeText: '',
    badgeClass: ''
  };
};
