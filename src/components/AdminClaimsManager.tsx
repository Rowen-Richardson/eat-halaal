import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Calendar, User, Phone, Mail, FileText, Shield, CheckCircle, X, ExternalLink, Search, Users, UserX, Eye, Clock, RotateCcw } from 'lucide-react';
import AdminOwnershipManager from './AdminOwnershipManager';

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  user_id: string;
  business_email: string;
  business_phone: string;
  status: string;
  created_at: string;
  halaal_certificate_url: string;
  proof_of_ownership_url?: string;
  halaal_certificate_expiry_date?: string;
  additional_notes?: string;
  rejection_reason?: string;
  restaurant?: {
    name: string;
    address: string;
    city: string;
    province: string;
  };
  profile?: {
    full_name: string;
    email?: string;
  } | null;
}

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  owner_id?: string;
  claim_status: string;
  is_verified: boolean;
}

const AdminClaimsManager = () => {
  const [claims, setClaims] = useState<RestaurantClaim[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredClaims, setFilteredClaims] = useState<RestaurantClaim[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [activeTab, setActiveTab] = useState<'claims' | 'ownership'>('claims');
  const [expandedClaimId, setExpandedClaimId] = useState<string | null>(null);

  useEffect(() => {
    fetchClaims();
    fetchUnclaimedRestaurants();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredClaims(claims);
      setFilteredRestaurants(restaurants);
    } else {
      const filtered = claims.filter(claim =>
        claim.restaurant?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.business_email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredClaims(filtered);

      const filteredRests = restaurants.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRestaurants(filteredRests);
    }
  }, [searchTerm, claims, restaurants]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      
      const { data: claimsData, error: claimsError } = await supabase
        .from('claims')
        .select('*')
        .order('created_at', { ascending: false });

      if (claimsError) {
        console.error('Error fetching claims:', claimsError);
        toast.error('Failed to fetch claims');
        return;
      }

      const claimsWithDetails = await Promise.all(
        (claimsData || []).map(async (claim) => {
          try {
            const { data: restaurantData } = await supabase
              .from('spots')
              .select('name, address, city, province')
              .eq('id', claim.restaurant_id)
              .single();

            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', claim.user_id)
              .single();

            return {
              ...claim,
              restaurant: restaurantData,
              profile: profileData
            };
          } catch (error) {
            console.error(`Error fetching details for claim ${claim.id}:`, error);
            return claim;
          }
        })
      );

      setClaims(claimsWithDetails);
      setFilteredClaims(claimsWithDetails);
    } catch (error) {
      console.error('Error in fetchClaims:', error);
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnclaimedRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('spots')
        .select('id, name, address, city, province, owner_id, claim_status, is_verified')
        .order('name');

      if (error) {
        console.error('Error fetching unclaimed restaurants:', error);
        return;
      }

      console.log('All restaurants fetched:', data);
      
      // Filter on the client side for better control
      const unclaimedRestaurants = (data || []).filter(restaurant => 
        restaurant.claim_status === 'unclaimed' || 
        restaurant.claim_status === 'rejected' ||
        (!restaurant.owner_id && !['verified', 'approved', 'pending'].includes(restaurant.claim_status))
      );
      
      console.log('Filtered unclaimed restaurants:', unclaimedRestaurants);
      setRestaurants(unclaimedRestaurants);
      setFilteredRestaurants(unclaimedRestaurants);
    } catch (error) {
      console.error('Error in fetchUnclaimedRestaurants:', error);
    }
  };

  const approveClaim = async (claimId: string) => {
    setProcessingId(claimId);
    try {
      const claim = claims.find(c => c.id === claimId);
      if (!claim) {
        toast.error('Claim not found');
        return;
      }

      console.log('Approving claim:', claimId, 'for restaurant:', claim.restaurant_id);

      // Update claim status first
      const { error: claimError } = await supabase
        .from('claims')
        .update({ 
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error updating claim:', claimError);
        toast.error('Failed to approve claim');
        return;
      }

      // Prepare restaurant update data
      const updateData: any = {
        is_verified: true,
        is_halaal_certified: true,
        claim_status: 'verified',
        owner_id: claim.user_id
      };

      if (claim.halaal_certificate_expiry_date) {
        updateData.halaal_certificate_expiry_date = claim.halaal_certificate_expiry_date;
      }

      console.log('Updating restaurant with data:', updateData);

      // Update restaurant table
      const { data: restaurantUpdateData, error: restaurantError } = await supabase
        .from('spots')
        .update(updateData)
        .eq('id', claim.restaurant_id)
        .select('*');

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        toast.error('Failed to update restaurant status');
        return;
      }

      console.log('Restaurant updated successfully:', restaurantUpdateData);

      // Add user role
      const { error: roleError } = await supabase
        .from('user_roles')
        .upsert({
          user_id: claim.user_id,
          role: 'restaurant_owner',
          restaurant_id: claim.restaurant_id
        });

      if (roleError) {
        console.error('Error adding user role:', roleError);
      }

      toast.success('Claim approved successfully - Restaurant is now verified and halaal certified');
      fetchClaims();
      fetchUnclaimedRestaurants();
    } catch (error) {
      console.error('Error approving claim:', error);
      toast.error('Failed to approve claim');
    } finally {
      setProcessingId(null);
    }
  };

  const rejectClaim = async (claimId: string) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setProcessingId(claimId);
    try {
      const claim = claims.find(c => c.id === claimId);
      
      const { error } = await supabase
        .from('claims')
        .update({ 
          status: 'rejected',
          rejection_reason: rejectionReason,
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', claimId);

      if (error) {
        console.error('Error rejecting claim:', error);
        toast.error('Failed to reject claim');
        return;
      }

      // IMPORTANT: Reset restaurant to unclaimed status so it can be claimed again
      if (claim?.restaurant_id) {
        const { error: restaurantError } = await supabase
          .from('spots')
          .update({
            claim_status: 'unclaimed',
            owner_id: null,
            is_verified: false,
            is_halaal_certified: false
          })
          .eq('id', claim.restaurant_id);

        if (restaurantError) {
          console.error('Error updating restaurant status:', restaurantError);
        }

        // Remove any existing user roles for this restaurant
        const { error: roleError } = await supabase
          .from('user_roles')
          .delete()
          .eq('restaurant_id', claim.restaurant_id)
          .eq('role', 'restaurant_owner');

        if (roleError) {
          console.error('Error removing user roles:', roleError);
        }
      }

      toast.success('Claim rejected - Restaurant is now available for claiming again');
      setRejectionReason('');
      setSelectedClaimId(null);
      fetchClaims();
      fetchUnclaimedRestaurants();
    } catch (error) {
      console.error('Error rejecting claim:', error);
      toast.error('Failed to reject claim');
    } finally {
      setProcessingId(null);
    }
  };

  const revokeApprovedClaim = async (claimId: string) => {
    if (!confirm('Are you sure you want to revoke this approved claim? This will remove ownership and make the restaurant available for claiming again.')) {
      return;
    }

    setProcessingId(claimId);
    try {
      const claim = claims.find(c => c.id === claimId);
      
      // Update claim status to revoked
      const { error: claimError } = await supabase
        .from('claims')
        .update({ 
          status: 'revoked',
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error revoking claim:', claimError);
        toast.error('Failed to revoke claim');
        return;
      }

      // Reset restaurant to unclaimed status so it can be claimed again
      if (claim?.restaurant_id) {
        const { error: restaurantError } = await supabase
          .from('spots')
          .update({
            claim_status: 'unclaimed',
            owner_id: null,
            is_verified: false,
            is_halaal_certified: false
          })
          .eq('id', claim.restaurant_id);

        if (restaurantError) {
          console.error('Error updating restaurant status:', restaurantError);
          toast.error('Failed to update restaurant status');
          return;
        }

        // Remove user roles
        const { error: roleError } = await supabase
          .from('user_roles')
          .delete()
          .eq('restaurant_id', claim.restaurant_id)
          .eq('role', 'restaurant_owner');

        if (roleError) {
          console.error('Error removing user roles:', roleError);
        }
      }

      toast.success('Claim revoked successfully');
      fetchClaims();
      fetchUnclaimedRestaurants();
    } catch (error) {
      console.error('Error revoking claim:', error);
      toast.error('Failed to revoke claim');
    } finally {
      setProcessingId(null);
    }
  };

  const resetToUnclaimed = async (claimId: string) => {
    if (!confirm('Are you sure you want to reset this restaurant to unclaimed status? This will make it available for claiming again.')) {
      return;
    }

    setProcessingId(claimId);
    try {
      const claim = claims.find(c => c.id === claimId);
      
      if (!claim?.restaurant_id) {
        toast.error('Restaurant not found');
        return;
      }

      console.log('Resetting restaurant to unclaimed:', claim.restaurant_id);

      // Reset restaurant to unclaimed status
      const { data: updateData, error: restaurantError } = await supabase
        .from('spots')
        .update({
          claim_status: 'unclaimed',
          owner_id: null,
          is_verified: false,
          is_halaal_certified: false,
          halaal_certificate_expiry_date: null
        })
        .eq('id', claim.restaurant_id)
        .select('*');

      if (restaurantError) {
        console.error('Error updating restaurant status:', restaurantError);
        toast.error('Failed to reset restaurant status');
        return;
      }

      console.log('Restaurant updated to:', updateData);

      // Remove any existing user roles for this restaurant
      const { error: roleError } = await supabase
        .from('user_roles')
        .delete()
        .eq('restaurant_id', claim.restaurant_id)
        .eq('role', 'restaurant_owner');

      if (roleError) {
        console.error('Error removing user roles:', roleError);
      }

      console.log('Restaurant reset successfully');
      toast.success('Restaurant reset to unclaimed status successfully');
      
      // Force refresh both lists to ensure UI is updated
      await Promise.all([fetchClaims(), fetchUnclaimedRestaurants()]);
    } catch (error) {
      console.error('Error resetting restaurant:', error);
      toast.error('Failed to reset restaurant');
    } finally {
      setProcessingId(null);
    }
  };

  const handleManageOwnership = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setActiveTab('ownership');
  };

  const handleBackToClaims = () => {
    setActiveTab('claims');
    setSelectedRestaurant(null);
    fetchClaims();
    fetchUnclaimedRestaurants();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="border-yellow-300 text-yellow-700">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'revoked':
        return <Badge className="bg-gray-100 text-gray-800">Revoked</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const toggleClaimExpansion = (claimId: string) => {
    setExpandedClaimId(expandedClaimId === claimId ? null : claimId);
  };

  if (activeTab === 'ownership' && selectedRestaurant) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBackToClaims}>
            ← Back to Claims Management
          </Button>
          <h2 className="text-xl font-semibold">
            Managing Ownership for {selectedRestaurant.name}
          </h2>
        </div>
        <AdminOwnershipManager restaurant={selectedRestaurant} onUpdate={fetchUnclaimedRestaurants} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 rounded"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by restaurant name, owner name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-gray-500">
          {filteredClaims.length} claims found
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Claims Section */}
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Ownership Claims</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredClaims.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No claims to review</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredClaims.map((claim) => (
                  <div key={claim.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">
                            {claim.restaurant?.name || 'Unknown Restaurant'}
                          </h4>
                          {getStatusBadge(claim.status)}
                        </div>
                        <p className="text-sm text-gray-600">
                          {claim.restaurant?.address}, {claim.restaurant?.city}
                        </p>
                        
                        <div className="grid grid-cols-1 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3 text-gray-500" />
                            <span>{claim.profile?.full_name || 'Unknown User'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-gray-500" />
                            <span>{claim.business_email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-3 w-3 text-gray-500" />
                            <span>{claim.business_phone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3 text-gray-500" />
                            <span>Applied: {new Date(claim.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          onClick={() => toggleClaimExpansion(claim.id)}
                          size="sm"
                          variant="outline"
                          className="flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          {expandedClaimId === claim.id ? 'Hide' : 'View'} Details
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedClaimId === claim.id && (
                      <div className="border-t pt-3 space-y-3">
                        <div className="grid grid-cols-1 gap-3">
                          {claim.halaal_certificate_url && (
                            <div>
                              <label className="text-sm font-medium text-gray-700">Halaal Certificate:</label>
                              <div className="mt-1">
                                <Button
                                  onClick={() => window.open(claim.halaal_certificate_url, '_blank')}
                                  size="sm"
                                  variant="outline"
                                  className="flex items-center gap-1"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  View Certificate
                                </Button>
                              </div>
                            </div>
                          )}
                          
                          {claim.proof_of_ownership_url && (
                            <div>
                              <label className="text-sm font-medium text-gray-700">Proof of Ownership:</label>
                              <div className="mt-1">
                                <Button
                                  onClick={() => window.open(claim.proof_of_ownership_url, '_blank')}
                                  size="sm"
                                  variant="outline"
                                  className="flex items-center gap-1"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  View Document
                                </Button>
                              </div>
                            </div>
                          )}
                          
                          {claim.halaal_certificate_expiry_date && (
                            <div>
                              <label className="text-sm font-medium text-gray-700">Certificate Expiry:</label>
                              <p className="text-sm text-gray-600 mt-1">
                                {new Date(claim.halaal_certificate_expiry_date).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                          
                          {claim.additional_notes && (
                            <div>
                              <label className="text-sm font-medium text-gray-700">Additional Notes:</label>
                              <p className="text-sm text-gray-600 mt-1">{claim.additional_notes}</p>
                            </div>
                          )}
                        </div>

                        {claim.status === 'rejected' && claim.rejection_reason && (
                          <div className="bg-red-50 border border-red-200 rounded p-3">
                            <span className="font-medium text-red-800 text-sm">Rejection Reason:</span>
                            <p className="text-red-700 text-sm mt-1">{claim.rejection_reason}</p>
                          </div>
                        )}

                        {claim.status === 'pending' && (
                          <div className="flex gap-2 pt-3 border-t">
                            <Button
                              onClick={() => approveClaim(claim.id)}
                              disabled={processingId === claim.id}
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {processingId === claim.id ? 'Approving...' : 'Approve'}
                            </Button>
                            
                            <div className="flex gap-2 flex-1">
                              {selectedClaimId === claim.id ? (
                                <>
                                  <Textarea
                                    placeholder="Enter rejection reason..."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    className="flex-1"
                                    rows={2}
                                  />
                                  <div className="flex flex-col gap-1">
                                    <Button
                                      onClick={() => rejectClaim(claim.id)}
                                      disabled={processingId === claim.id || !rejectionReason.trim()}
                                      variant="destructive"
                                      size="sm"
                                    >
                                      {processingId === claim.id ? 'Rejecting...' : 'Reject'}
                                    </Button>
                                    <Button
                                      onClick={() => {
                                        setSelectedClaimId(null);
                                        setRejectionReason('');
                                      }}
                                      variant="outline"
                                      size="sm"
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <Button
                                  onClick={() => setSelectedClaimId(claim.id)}
                                  variant="outline"
                                  size="sm"
                                  className="border-red-300 text-red-700 hover:bg-red-50"
                                >
                                  <X className="h-3 w-3 mr-1" />
                                  Reject
                                </Button>
                              )}
                            </div>
                          </div>
                        )}

                        {claim.status === 'approved' && (
                          <div className="flex gap-2 pt-3 border-t">
                            <Button
                              onClick={() => revokeApprovedClaim(claim.id)}
                              disabled={processingId === claim.id}
                              variant="destructive"
                              size="sm"
                              className="flex items-center gap-1"
                            >
                              <UserX className="h-3 w-3" />
                              {processingId === claim.id ? 'Revoking...' : 'Revoke Ownership'}
                            </Button>
                          </div>
                        )}

                        {(claim.status === 'rejected' || claim.status === 'revoked') && (
                          <div className="flex gap-2 pt-3 border-t">
                            <Button
                              onClick={() => resetToUnclaimed(claim.id)}
                              disabled={processingId === claim.id}
                              variant="outline"
                              size="sm"
                              className="flex items-center gap-1 border-blue-300 text-blue-700 hover:bg-blue-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              {processingId === claim.id ? 'Resetting...' : 'Reset to Unclaimed'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Unclaimed Restaurants Section */}
        <Card>
          <CardHeader>
            <CardTitle>Restaurants Available for Claiming</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredRestaurants.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No unclaimed restaurants found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRestaurants.map((restaurant) => (
                  <div key={restaurant.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{restaurant.name}</h4>
                        <p className="text-sm text-gray-600">
                          {restaurant.address}, {restaurant.city}, {restaurant.province}
                        </p>
                        <div className="mt-1">
                          <Badge variant={restaurant.claim_status === 'unclaimed' ? 'secondary' : 'outline'}>
                            {restaurant.claim_status}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleManageOwnership(restaurant)}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1"
                      >
                        <Users className="h-3 w-3" />
                        Manage Ownership
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminClaimsManager;
