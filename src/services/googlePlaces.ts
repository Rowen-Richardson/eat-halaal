
import { geolocationService } from './geolocation';

const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

interface ParsedPlace {
  name: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  website: string;
  latitude?: number;
  longitude?: number;
  photoUrl?: string;
}

class GooglePlacesService {
  private isLoaded = false;
  private loadingPromise: Promise<void> | null = null;
  private retryCount = 0;
  private maxRetries = 3;

  async loadGoogleMaps(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = this.attemptLoad();
    return this.loadingPromise;
  }

  private async attemptLoad(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!GOOGLE_API_KEY) {
        reject(new Error('Google Maps API key is not configured.'));
        return;
      }

      if (window.google && window.google.maps && window.google.maps.places) {
        this.isLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places&callback=initGoogleMaps`;
      script.async = true;
      script.defer = true;

      // Global callback for Google Maps
      (window as any).initGoogleMaps = () => {
        this.isLoaded = true;
        resolve();
      };
      
      script.onload = () => {
        // Fallback if callback doesn't fire
        setTimeout(() => {
          if (window.google && window.google.maps) {
            this.isLoaded = true;
            resolve();
          }
        }, 1000);
      };
      
      script.onerror = () => {
        console.error(`Failed to load Google Maps API (attempt ${this.retryCount + 1})`);
        
        if (this.retryCount < this.maxRetries) {
          this.retryCount++;
          this.loadingPromise = null;
          
          // Retry after delay
          setTimeout(() => {
            this.attemptLoad().then(resolve).catch(reject);
          }, 2000 * this.retryCount);
        } else {
          reject(new Error('Failed to load Google Maps API after multiple attempts'));
        }
      };

      document.head.appendChild(script);
    });
  }

  async createAutocomplete(input: HTMLInputElement, onPlaceSelected?: (place: ParsedPlace) => void): Promise<google.maps.places.Autocomplete | null> {
    try {
      await this.loadGoogleMaps();
      
      if (!window.google?.maps?.places) {
        console.warn('Google Places not available, falling back to manual input');
        return null;
      }
      
      const autocomplete = new window.google.maps.places.Autocomplete(input, {
        types: ['establishment'],
        fields: ['place_id', 'name', 'formatted_address', 'address_components', 'formatted_phone_number', 'website', 'geometry', 'photos'],
        componentRestrictions: { country: 'za' } // Restrict to South Africa
      });

      // Bias to user location if available
      const bias = geolocationService.getBias();
      if (bias) {
        const bounds = new window.google.maps.LatLngBounds(
          new window.google.maps.LatLng(bias.lat() - 0.01, bias.lng() - 0.01),
          new window.google.maps.LatLng(bias.lat() + 0.01, bias.lng() + 0.01)
        );
        autocomplete.setBounds(bounds);
      }

      if (onPlaceSelected) {
        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          console.log('Place changed event triggered:', place);
          
          if (place && place.address_components) {
            const parsed = this.parsePlace(place);
            console.log('Parsed place data (direct):', parsed);
            onPlaceSelected(parsed);
          } else if (place && (place as any).place_id) {
            // Fallback: fetch full place details when address_components are missing
            try {
              const service = new window.google.maps.places.PlacesService(document.createElement('div'));
              service.getDetails(
                {
                  placeId: (place as any).place_id,
                  fields: ['name', 'formatted_address', 'address_components', 'formatted_phone_number', 'website', 'geometry', 'photos'],
                },
                (details, status) => {
                  if (status === window.google.maps.places.PlacesServiceStatus.OK && details) {
                    const parsed = this.parsePlace(details);
                    console.log('Parsed place data (via getDetails):', parsed);
                    onPlaceSelected(parsed);
                  } else {
                    console.warn('Failed to fetch place details:', status, details);
                  }
                }
              );
            } catch (err) {
              console.error('Error fetching place details:', err);
            }
          } else {
            console.log('Place data incomplete or missing address_components and place_id:', place);
          }
        });
      }

      return autocomplete;
    } catch (error) {
      console.error('Failed to create autocomplete:', error);
      console.warn('Autocomplete unavailable, using manual input fallback');
      return null;
    }
  }

  private parsePlace(place: google.maps.places.PlaceResult): ParsedPlace {
    const components = place.address_components || [];
    
    let streetNumber = '';
    let route = '';
    let city = '';
    let province = '';
    let postalCode = '';

    components.forEach(component => {
      const types = component.types;
      
      if (types.includes('street_number')) {
        streetNumber = component.long_name;
      } else if (types.includes('route')) {
        route = component.long_name;
      } else if (types.includes('locality') || types.includes('sublocality')) {
        city = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        province = component.long_name;
      } else if (types.includes('postal_code')) {
        postalCode = component.long_name;
      }
    });

    // Use formatted_address for complete address, fallback to components
    const address = place.formatted_address || [streetNumber, route].filter(Boolean).join(' ');

    // Get coordinates if available
    const latitude = place.geometry?.location?.lat();
    const longitude = place.geometry?.location?.lng();

    // Get first photo URL if available
    let photoUrl = '';
    if (place.photos && place.photos.length > 0) {
      const photo = place.photos[0];
      photoUrl = photo.getUrl({ maxWidth: 800 });
    }

    return {
      name: place.name || '',
      address: address,
      city,
      province,
      postalCode,
      phone: place.formatted_phone_number || '',
      website: place.website || '',
      latitude,
      longitude,
      photoUrl
    };
  }

  isGoogleMapsLoaded(): boolean {
    return this.isLoaded && Boolean(window.google?.maps?.places);
  }
}

export const googlePlacesService = new GooglePlacesService();
