
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { 
  Upload, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  Shield,
  Award,
  Instagram,
  Facebook,
  Camera
} from 'lucide-react';

interface RestaurantProfileTabProps {
  restaurant: any;
}

const RestaurantProfileTab = ({ restaurant }: RestaurantProfileTabProps) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    address: restaurant?.address || '',
    city: restaurant?.city || '',
    province: restaurant?.province || '',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
    website: restaurant?.website || '',
    instagram_url: restaurant?.instagram_url || '',
    facebook_url: restaurant?.facebook_url || '',
    delivery_available: restaurant?.delivery_available || false,
    pickup_available: restaurant?.pickup_available || true,
    opening_hours: restaurant?.opening_hours || {}
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!user || !restaurant?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('spots')
        .update({
          name: formData.name,
          description: formData.description,
          address: formData.address,
          city: formData.city,
          province: formData.province,
          phone: formData.phone,
          email: formData.email,
          website: formData.website,
          instagram_url: formData.instagram_url,
          facebook_url: formData.facebook_url,
          delivery_available: formData.delivery_available,
          pickup_available: formData.pickup_available,
          opening_hours: formData.opening_hours
        })
        .eq('id', restaurant.id);

      if (error) throw error;
      toast.success('Restaurant profile updated successfully');
    } catch (error: any) {
      console.error('Error updating restaurant:', error);
      toast.error('Failed to update restaurant profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (type: 'logo' | 'cover') => {
    // Placeholder for image upload functionality
    toast.info('Image upload feature coming soon');
  };

  const provinces = [
    'Western Cape', 'Eastern Cape', 'Northern Cape', 'Free State',
    'KwaZulu-Natal', 'North West', 'Gauteng', 'Mpumalanga', 'Limpopo'
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Restaurant</h2>
          <p className="text-gray-600">Manage your restaurant information and settings</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Images Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Restaurant Images
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Restaurant Logo</Label>
              <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Upload your restaurant logo</p>
                <Button variant="outline" size="sm" onClick={() => handleImageUpload('logo')}>
                  Choose File
                </Button>
              </div>
            </div>
            <div>
              <Label>Cover Image</Label>
              <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Upload cover image</p>
                <Button variant="outline" size="sm" onClick={() => handleImageUpload('cover')}>
                  Choose File
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Restaurant Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter restaurant name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+27 12 345 6789"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe your restaurant..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="restaurant@example.com"
              />
            </div>
            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://yourrestaurant.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="address">Street Address *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="123 Main Street"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Cape Town"
              />
            </div>
            <div>
              <Label htmlFor="province">Province *</Label>
              <Select 
                value={formData.province || undefined} 
                onValueChange={(value) => handleInputChange('province', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select province" />
                </SelectTrigger>
                <SelectContent>
                  {provinces.map(province => (
                    <SelectItem key={province} value={province}>
                      {province}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Options */}
      <Card>
        <CardHeader>
          <CardTitle>Service Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="pickup">Pickup Available</Label>
              <p className="text-sm text-gray-600">Customers can collect orders</p>
            </div>
            <Switch
              id="pickup"
              checked={formData.pickup_available}
              onCheckedChange={(checked) => handleInputChange('pickup_available', checked)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="delivery">Delivery Available</Label>
              <p className="text-sm text-gray-600">Offer delivery service</p>
            </div>
            <Switch
              id="delivery"
              checked={formData.delivery_available}
              onCheckedChange={(checked) => handleInputChange('delivery_available', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Media */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="instagram">Instagram URL</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  <Instagram className="h-4 w-4" />
                </span>
                <Input
                  id="instagram"
                  className="rounded-l-none"
                  value={formData.instagram_url}
                  onChange={(e) => handleInputChange('instagram_url', e.target.value)}
                  placeholder="https://instagram.com/yourrestaurant"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="facebook">Facebook URL</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  <Facebook className="h-4 w-4" />
                </span>
                <Input
                  id="facebook"
                  className="rounded-l-none"
                  value={formData.facebook_url}
                  onChange={(e) => handleInputChange('facebook_url', e.target.value)}
                  placeholder="https://facebook.com/yourrestaurant"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Verification Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">Restaurant Verification</p>
                  <p className="text-sm text-gray-600">Verified via platform review</p>
                </div>
              </div>
              {restaurant?.is_verified ? (
                <Badge variant="default" className="bg-blue-100 text-blue-800">Verified</Badge>
              ) : (
                <Badge variant="outline">Pending</Badge>
              )}
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium">Halaal Certification</p>
                  <p className="text-sm text-gray-600">Certified by Halaal Foundation</p>
                </div>
              </div>
              {restaurant?.is_halaal_certified ? (
                <Badge variant="default" className="bg-green-100 text-green-800">Certified</Badge>
              ) : (
                <Badge variant="outline">Not Certified</Badge>
              )}
            </div>

            {restaurant?.is_halaal_certified && (
              <div className="mt-4">
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Update Halaal Certificate
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantProfileTab;
