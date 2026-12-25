
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Shield, CheckCircle, XCircle, Clock, MapPin, Phone, Mail } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  phone: string | null;
  email: string | null;
  cuisine_type: string | null;
  is_verified: boolean;
  verification_status: string;
  verification_notes: string | null;
  halaal_certificate_image_url: string | null;
  is_halaal_certified: boolean;
  created_at: string;
  owner_id: string | null;
}

const RestaurantVerificationManager = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'verified' | 'rejected'>('pending');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('spots')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      toast.error('Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationUpdate = async (restaurantId: string) => {
    if (!selectedRestaurant) return;

    try {
      const { error } = await supabase
        .from('spots')
        .update({
          verification_status: verificationStatus,
          verification_notes: verificationNotes,
          is_verified: verificationStatus === 'verified'
        })
        .eq('id', restaurantId);

      if (error) throw error;

      toast.success('Verification status updated successfully');
      setSelectedRestaurant(null);
      setVerificationNotes('');
      setVerificationStatus('pending');
      fetchRestaurants();
    } catch (error) {
      console.error('Error updating verification:', error);
      toast.error('Failed to update verification status');
    }
  };

  const getStatusBadge = (status: string, isVerified: boolean) => {
    if (isVerified && status === 'verified') {
      return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge>;
    } else if (status === 'rejected') {
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
    } else {
      return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  const getPendingCount = () => {
    return restaurants.filter(r => r.verification_status === 'pending').length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold">{getPendingCount()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Verified</p>
                <p className="text-2xl font-bold">
                  {restaurants.filter(r => r.is_verified).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold">
                  {restaurants.filter(r => r.verification_status === 'rejected').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold">{restaurants.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Restaurants Table */}
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Verification Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Halaal Certified</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restaurants.map((restaurant) => (
                <TableRow key={restaurant.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{restaurant.name}</p>
                      <p className="text-sm text-gray-500">{restaurant.cuisine_type}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      <span className="text-sm">{restaurant.city}, {restaurant.province}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {restaurant.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-gray-400" />
                          <span className="text-sm">{restaurant.phone}</span>
                        </div>
                      )}
                      {restaurant.email && (
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-gray-400" />
                          <span className="text-sm">{restaurant.email}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {restaurant.is_halaal_certified ? (
                      <Badge className="bg-green-100 text-green-800">Yes</Badge>
                    ) : (
                      <Badge variant="outline">No</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(restaurant.verification_status, restaurant.is_verified)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedRestaurant(restaurant);
                        setVerificationStatus(restaurant.verification_status as any);
                        setVerificationNotes(restaurant.verification_notes || '');
                      }}
                    >
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Verification Modal */}
      {selectedRestaurant && (
        <Card>
          <CardHeader>
            <CardTitle>Review Restaurant: {selectedRestaurant.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Restaurant Details</h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Name:</strong> {selectedRestaurant.name}</p>
                  <p><strong>Address:</strong> {selectedRestaurant.address}</p>
                  <p><strong>City:</strong> {selectedRestaurant.city}, {selectedRestaurant.province}</p>
                  <p><strong>Cuisine:</strong> {selectedRestaurant.cuisine_type || 'Not specified'}</p>
                  <p><strong>Phone:</strong> {selectedRestaurant.phone || 'Not provided'}</p>
                  <p><strong>Email:</strong> {selectedRestaurant.email || 'Not provided'}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Halaal Certification</h4>
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Certified:</strong> {selectedRestaurant.is_halaal_certified ? 'Yes' : 'No'}
                  </p>
                  {selectedRestaurant.halaal_certificate_image_url && (
                    <div>
                      <p className="text-sm font-medium mb-2">Certificate:</p>
                      <img 
                        src={selectedRestaurant.halaal_certificate_image_url} 
                        alt="Halaal Certificate" 
                        className="w-full max-w-sm rounded border"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Verification Status</label>
                <Select value={verificationStatus} onValueChange={(value: 'pending' | 'verified' | 'rejected') => setVerificationStatus(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending Review</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Verification Notes</label>
                <Textarea
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  placeholder="Add notes about the verification decision..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedRestaurant(null);
                    setVerificationNotes('');
                    setVerificationStatus('pending');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleVerificationUpdate(selectedRestaurant.id)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Update Status
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RestaurantVerificationManager;
