
import { supabase } from '@/integrations/supabase/client';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  existingRestaurant?: {
    id: string;
    name: string;
    address: string;
    city: string;
    province: string;
  };
}

export const checkForDuplicateRestaurant = async (
  name: string,
  address: string,
  city: string,
  province: string
): Promise<DuplicateCheckResult> => {
  try {
    console.log('Checking for duplicates:', { name, address, city, province });
    
    // Normalize the inputs for comparison
    const normalizedName = name.trim().toLowerCase().replace(/[^\w\s]/g, '');
    const normalizedAddress = address.trim().toLowerCase().replace(/[^\w\s]/g, '');
    const normalizedCity = city.trim().toLowerCase();
    const normalizedProvince = province.trim().toLowerCase();

    console.log('Normalized inputs:', { normalizedName, normalizedAddress, normalizedCity, normalizedProvince });

    // First, get all restaurants in the same city and province
    const { data: restaurants, error } = await supabase
      .from('spots_with_verification')
      .select('id, name, address, city, province')
      .eq('is_active', true)
      .ilike('city', normalizedCity)
      .ilike('province', normalizedProvince);

    if (error) {
      console.error('Error fetching restaurants for duplicate check:', error);
      return { isDuplicate: false };
    }

    console.log('Found restaurants in same city/province:', restaurants?.length || 0);

    if (!restaurants || restaurants.length === 0) {
      return { isDuplicate: false };
    }

    // Check each restaurant for potential duplicates
    for (const restaurant of spots) {
      const existingNormalizedName = spot.name.trim().toLowerCase().replace(/[^\w\s]/g, '');
      const existingNormalizedAddress = spot.address.trim().toLowerCase().replace(/[^\w\s]/g, '');

      console.log('Comparing with:', { 
        existing: { name: existingNormalizedName, address: existingNormalizedAddress },
        new: { name: normalizedName, address: normalizedAddress }
      });

      // Check for exact name and address match
      if (existingNormalizedName === normalizedName && existingNormalizedAddress === normalizedAddress) {
        console.log('Found exact match:', restaurant);
        return {
          isDuplicate: true,
          existingRestaurant: restaurant
        };
      }

      // Check for same address with similar name
      if (existingNormalizedAddress === normalizedAddress) {
        const nameDistance = levenshteinDistance(normalizedName, existingNormalizedName);
        const similarityThreshold = Math.max(2, Math.floor(Math.min(normalizedName.length, existingNormalizedName.length) * 0.3));
        
        console.log('Same address, name distance:', nameDistance, 'threshold:', similarityThreshold);
        
        if (nameDistance <= similarityThreshold || 
            existingNormalizedName.includes(normalizedName) || 
            normalizedName.includes(existingNormalizedName)) {
          console.log('Found address match with similar name:', restaurant);
          return {
            isDuplicate: true,
            existingRestaurant: restaurant
          };
        }
      }

      // Check for exact name match (different addresses might be branches)
      if (existingNormalizedName === normalizedName) {
        // Check if addresses are very similar (might be same location with different formatting)
        const addressDistance = levenshteinDistance(normalizedAddress, existingNormalizedAddress);
        const addressThreshold = Math.max(3, Math.floor(Math.min(normalizedAddress.length, existingNormalizedAddress.length) * 0.4));
        
        console.log('Same name, address distance:', addressDistance, 'threshold:', addressThreshold);
        
        if (addressDistance <= addressThreshold) {
          console.log('Found name match with similar address:', restaurant);
          return {
            isDuplicate: true,
            existingRestaurant: restaurant
          };
        }
      }
    }

    console.log('No duplicates found');
    return { isDuplicate: false };
  } catch (error) {
    console.error('Error in duplicate check:', error);
    return { isDuplicate: false };
  }
};

// Improved Levenshtein distance implementation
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
          matrix[j - 1][i - 1] + 1, // substitution
          matrix[j][i - 1] + 1,     // insertion
          matrix[j - 1][i] + 1      // deletion
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};
