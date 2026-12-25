import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { MapPin, Phone, Calendar } from 'lucide-react';
import DuplicateRestaurantDialog from '@/components/DuplicateRestaurantDialog';
import FileUpload from '@/components/ui/file-upload';
import GooglePlacesSearch from '@/components/GooglePlacesSearch';
import CuisineMultiSelect from '@/components/CuisineMultiSelect';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  postal_code?: string;
  phone?: string;
  email?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  restaurant_type: string;
  cuisine_type?: string;
  price_range?: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  claim_status?: string;
  owner_id?: string;
}

interface DuplicateCandidate {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  similarity_score: number;
}

const AddRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [duplicateRestaurant, setDuplicateRestaurant] = useState<DuplicateCandidate | null>(null);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [bypassDuplicateCheck, setBypassDuplicateCheck] = useState(false);
  const [showCommunityVerifiedDialog, setShowCommunityVerifiedDialog] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    postal_code: '',
    phone: '',
    email: '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    restaurant_type: '' as 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck' | '',
    cuisine_type: [] as string[],
    price_range: '',
    imageUrl: '',
    claimAsOwner: false,
    // Owner claim fields
    ownerFullName: '',
    ownerPhoneNumber: '',
    halaalCertificateFile: null as File | null,
    halaalCertificateUrl: '',
    certificationBody: 'SANHA',
    certificateExpiryDate: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const handlePlaceSelect = (place: any) => {
    console.log('Place selected:', place);
    setFormData(prev => ({
      ...prev,
      name: place.name || '',
      address: place.address || '',
      city: place.city || '',
      province: place.province || '',
      postal_code: place.postal_code || '',
      phone: place.phone || '',
      website: place.website || '',
      imageUrl: place.photo_url || ''
    }));
    toast.success('Restaurant details auto-populated from Google Places!');
  };

  const checkForDuplicates = async (name: string, address: string) => {
    if (!name.trim() || !address.trim()) return null;

    try {
      const { data, error } = await supabase
        .from('spots')
        .select('id, name, address, city, province')
        .ilike('name', `%${name}%`)
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        return {
          id: data[0].id,
          name: data[0].name,
          address: data[0].address,
          city: data[0].city,
          province: data[0].province,
          similarity_score: 0.8
        };
      }

      return null;
    } catch (error) {
      console.error('Error checking duplicates:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Form submission started');
    console.log('User authenticated:', !!user);
    console.log('Form data:', formData);
    
    if (!user) {
      toast.error('Please sign in to add a restaurant');
      return;
    }

    // Validate required basic fields
    if (!formData.name.trim()) {
      toast.error('Please enter a restaurant name');
      return;
    }

    if (!formData.address.trim()) {
      toast.error('Please enter a restaurant address');
      return;
    }

    if (!formData.city.trim()) {
      toast.error('Please enter a city');
      return;
    }

    if (!formData.province) {
      toast.error('Please select a province');
      return;
    }

    if (!formData.restaurant_type) {
      toast.error('Please select a restaurant type');
      return;
    }

    // Validate owner claim fields if claiming ownership
    if (formData.claimAsOwner) {
      if (!formData.ownerFullName || !formData.ownerPhoneNumber || (!formData.halaalCertificateFile && formData.certificationBody !== 'Community Verified') || !formData.certificateExpiryDate) {
        toast.error('Please fill in all required fields for ownership claim');
        return;
      }
    }

    setLoading(true);

    try {
      if (!bypassDuplicateCheck) {
        const duplicateResult = await checkForDuplicates(formData.name, formData.address);
        if (duplicateResult) {
          setDuplicateRestaurant(duplicateResult);
          setShowDuplicateDialog(true);
          setLoading(false);
          return;
        }
      }

      let halaalCertificateUrl = '';
      
      // Upload halaal certificate if provided
      if (formData.halaalCertificateFile && formData.certificationBody !== 'Community Verified') {
        const fileExt = formData.halaalCertificateFile.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('restaurant-documents')
          .upload(`halaal-certificates/${fileName}`, formData.halaalCertificateFile);

        if (uploadError) {
          console.error('Error uploading file:', uploadError);
          toast.error('Failed to upload halaal certificate');
          setLoading(false);
          return;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('restaurant-documents')
          .getPublicUrl(uploadData.path);

        halaalCertificateUrl = publicUrl;
      }

      const restaurantData = {
        name: formData.name,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        postal_code: formData.postal_code || null,
        phone: formData.phone || null,
        email: formData.email || null,
        website: formData.website || null,
        instagram: formData.instagram || null,
        facebook: formData.facebook || null,
        tiktok: formData.tiktok || null,
        restaurant_type: formData.restaurant_type,
        cuisine_type: formData.cuisine_type.length > 0 ? JSON.stringify(formData.cuisine_type) : null,
        price_range: formData.price_range || null,
        is_halaal_certified: formData.claimAsOwner && !!formData.halaalCertificateFile,
        halaal_certificate_url: halaalCertificateUrl || null,
        claim_status: formData.claimAsOwner ? 'pending' : 'unclaimed',
        owner_id: formData.claimAsOwner ? user.id : null,
        is_verified: false,
        verification_status: 'pending',
        subscription_tier: 'basic',
        image_url: formData.imageUrl || null
      };

      const { data: restaurant, error } = await supabase
        .from('spots')
        .insert(restaurantData)
        .select()
        .single();

      if (error) throw error;

      if (formData.claimAsOwner) {
        const claimData = {
          restaurant_id: restaurant.id,
          user_id: user.id,
          business_email: formData.email || user.email || '',
          business_phone: formData.ownerPhoneNumber,
          halaal_certificate_url: halaalCertificateUrl,
          certification_body: formData.certificationBody,
          halaal_certificate_expiry_date: formData.certificateExpiryDate,
          additional_notes: `Restaurant added by owner. Full name: ${formData.ownerFullName}`,
          status: 'pending'
        };

        const { error: claimError } = await supabase
          .from('claims')
          .insert([claimData]);

        if (claimError) {
          console.error('Error creating claim:', claimError);
        }

        toast.success('Restaurant added successfully! Your ownership claim is under review.');
        navigate('/restaurant-dashboard');
      } else {
        toast.success('Restaurant added successfully!');
        navigate('/restaurants');
      }
    } catch (error: any) {
      console.error('Error adding restaurant:', error);
      toast.error(`Failed to add restaurant: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateContinue = () => {
    setBypassDuplicateCheck(true);
    setShowDuplicateDialog(false);
    handleSubmit(new Event('submit') as any);
  };

  const handleDuplicateClose = () => {
    setShowDuplicateDialog(false);
    setDuplicateRestaurant(null);
  };

  const handleFileUpload = (file: File | null, url: string) => {
    setFormData(prev => ({
      ...prev,
      halaalCertificateFile: file,
      halaalCertificateUrl: url
    }));
  };

  const handleCertificationBodyChange = (value: string) => {
    setFormData(prev => ({ ...prev, certificationBody: value }));
    
    if (value === 'Community Verified') {
      setShowCommunityVerifiedDialog(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Restaurant</h1>
          <p className="text-gray-600">Help the community discover amazing halaal restaurants</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-green-600" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {!showManualEntry ? (
                <div className="space-y-4">
                  <Label>Search for Restaurant</Label>
                  <GooglePlacesSearch
                    onPlaceSelect={handlePlaceSelect}
                    onManualEntry={() => setShowManualEntry(true)}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Restaurant Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter restaurant name..."
                      required
                    />
                  </div>
                  <div>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setShowManualEntry(false)}
                      className="mt-6"
                    >
                      ← Back to search
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div>
                  <Label htmlFor="restaurant_type">Restaurant Type *</Label>
                  <Select
                    value={formData.restaurant_type}
                    onValueChange={(value: typeof formData.restaurant_type) => setFormData(prev => ({ ...prev, restaurant_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual_dining">Casual Dining</SelectItem>
                      <SelectItem value="fast_food">Fast Food</SelectItem>
                      <SelectItem value="fine_dining">Fine Dining</SelectItem>
                      <SelectItem value="takeaway">Takeaway</SelectItem>
                      <SelectItem value="cafe">Café</SelectItem>
                      <SelectItem value="bakery">Bakery</SelectItem>
                      <SelectItem value="food_truck">Food Truck</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the restaurant, its atmosphere, and specialties..."
                  rows={3}
                />
              </div>

              {/* Restaurant Image Preview */}
              {formData.imageUrl && (
                <div>
                  <Label>Restaurant Image</Label>
                  <div className="mt-2 p-4 border-2 border-dashed border-green-200 rounded-lg bg-green-50">
                    <div className="flex items-start gap-4">
                      <img
                        src={formData.imageUrl}
                        alt={formData.name}
                        className="w-32 h-24 object-cover rounded-lg border"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-800">
                          Preview image from Google Places
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          This image will be used as the restaurant's preview photo
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="cuisine_type">Cuisine Types</Label>
                  <CuisineMultiSelect
                    value={formData.cuisine_type}
                    onChange={(value) => setFormData(prev => ({ ...prev, cuisine_type: value }))}
                    placeholder="Select cuisine types..."
                  />
                </div>
                
                <div>
                  <Label htmlFor="price_range">Price Range</Label>
                  <Select
                    value={formData.price_range}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, price_range: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select price range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="budget">Budget (R)</SelectItem>
                      <SelectItem value="mid_range">Mid-Range (RR)</SelectItem>
                      <SelectItem value="upscale">Upscale (RRR)</SelectItem>
                      <SelectItem value="fine_dining">Fine Dining (RRR+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location & Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-green-600" />
                Location & Contact
                {formData.imageUrl && (
                  <span className="text-sm text-green-600 font-normal ml-2">
                    (Auto-populated from Google Places)
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Street address"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="City"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="province">Province *</Label>
                  <Select
                    value={formData.province}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, province: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select province" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Western Cape">Western Cape</SelectItem>
                      <SelectItem value="Gauteng">Gauteng</SelectItem>
                      <SelectItem value="KwaZulu-Natal">KwaZulu-Natal</SelectItem>
                      <SelectItem value="Eastern Cape">Eastern Cape</SelectItem>
                      <SelectItem value="Free State">Free State</SelectItem>
                      <SelectItem value="Limpopo">Limpopo</SelectItem>
                      <SelectItem value="Mpumalanga">Mpumalanga</SelectItem>
                      <SelectItem value="North West">North West</SelectItem>
                      <SelectItem value="Northern Cape">Northern Cape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={formData.postal_code}
                    onChange={(e) => setFormData(prev => ({ ...prev, postal_code: e.target.value }))}
                    placeholder="Postal code"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+27 11 123 4567"
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="contact@restaurant.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://www.restaurant.com"
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Media */}
          <Card>
            <CardHeader>
              <CardTitle>Social Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input
                    id="instagram"
                    value={formData.instagram}
                    onChange={(e) => setFormData(prev => ({ ...prev, instagram: e.target.value }))}
                    placeholder="@restaurant_handle"
                  />
                </div>
                
                <div>
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input
                    id="facebook"
                    value={formData.facebook}
                    onChange={(e) => setFormData(prev => ({ ...prev, facebook: e.target.value }))}
                    placeholder="facebook.com/restaurant"
                  />
                </div>
                
                <div>
                  <Label htmlFor="tiktok">TikTok</Label>
                  <Input
                    id="tiktok"
                    value={formData.tiktok}
                    onChange={(e) => setFormData(prev => ({ ...prev, tiktok: e.target.value }))}
                    placeholder="@restaurant_tiktok"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ownership Claim - Updated with Community Verified logic */}
          <Card>
            <CardHeader>
              <CardTitle>Ownership</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="claimAsOwner"
                  checked={formData.claimAsOwner}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, claimAsOwner: checked }))}
                />
                <Label htmlFor="claimAsOwner">I am the owner of this restaurant</Label>
              </div>
              
              {formData.claimAsOwner && (
                <div className="mt-6 space-y-6 p-4 border rounded-lg bg-amber-50">
                  <p className="text-sm text-amber-800 font-medium">
                    To fast-track your application, please provide the following information:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="ownerFullName">Full Name *</Label>
                      <Input
                        id="ownerFullName"
                        value={formData.ownerFullName}
                        onChange={(e) => setFormData(prev => ({ ...prev, ownerFullName: e.target.value }))}
                        placeholder="Your full name"
                        required={formData.claimAsOwner}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="ownerPhoneNumber">Phone Number *</Label>
                      <Input
                        id="ownerPhoneNumber"
                        value={formData.ownerPhoneNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, ownerPhoneNumber: e.target.value }))}
                        placeholder="+27 11 123 4567"
                        required={formData.claimAsOwner}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="certificationBody">Certification Body *</Label>
                      <Select
                        value={formData.certificationBody}
                        onValueChange={handleCertificationBodyChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select certification body" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SANHA">SANHA</SelectItem>
                          <SelectItem value="NIHT">NIHT</SelectItem>
                          <SelectItem value="MJC">MJC</SelectItem>
                          <SelectItem value="Community Verified">Community Verified</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {formData.certificationBody !== 'Community Verified' && (
                      <div>
                        <Label htmlFor="certificateExpiryDate">Certificate Expiry Date *</Label>
                        <Input
                          id="certificateExpiryDate"
                          type="date"
                          value={formData.certificateExpiryDate}
                          onChange={(e) => setFormData(prev => ({ ...prev, certificateExpiryDate: e.target.value }))}
                          required={formData.claimAsOwner && formData.certificationBody !== 'Community Verified'}
                        />
                      </div>
                    )}
                  </div>

                  {formData.certificationBody !== 'Community Verified' && (
                    <FileUpload
                      id="halaalCertificate"
                      label="Halaal Certificate *"
                      description="Upload a clear image of your halaal certificate"
                      accept="image/*"
                      onChange={handleFileUpload}
                      required={formData.claimAsOwner && formData.certificationBody !== 'Community Verified'}
                    />
                  )}
                </div>
              )}
              
              {!formData.claimAsOwner && (
                <p className="text-sm text-gray-600">
                  You can add this restaurant to our directory without claiming ownership. Restaurant owners can claim their restaurants later.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => navigate('/restaurants')}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Adding...' : 'Add Restaurant'}
            </Button>
          </div>
        </form>

        {/* Community Verified Dialog */}
        <Dialog open={showCommunityVerifiedDialog} onOpenChange={setShowCommunityVerifiedDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-green-700">Community Verified Restaurant</DialogTitle>
              <DialogDescription className="text-gray-600 space-y-3">
                <p>
                  You've selected "Community Verified" certification. This means:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Your restaurant will be marked as community-verified</li>
                  <li>No halaal certificate upload is required</li>
                  <li>The community will help verify the halaal status</li>
                  <li>You can always update to formal certification later</li>
                </ul>
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end">
              <Button onClick={() => setShowCommunityVerifiedDialog(false)}>
                Got it
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <DuplicateRestaurantDialog
          isOpen={showDuplicateDialog}
          onClose={handleDuplicateClose}
          onContinue={handleDuplicateContinue}
          existingRestaurant={duplicateRestaurant}
          newRestaurantName={formData.name}
        />
      </div>
    </div>
  );
};

export default AddRestaurant;
