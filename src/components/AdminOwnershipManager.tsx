
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { User, UserX, UserPlus, AlertTriangle, CheckCircle, Mail, Phone } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  owner_id?: string;
  claim_status: string;
  is_verified: boolean;
}

interface RestaurantClaim {
  id: string;
  user_id: string;
  status: string;
  created_at: string;
  business_email: string;
  business_phone: string;
  profiles?: {
    full_name: string;
  } | null;
}

interface AdminOwnershipManagerProps {
  restaurant: Restaurant;
  onUpdate: () => void;
}

const AdminOwnershipManager = ({ restaurant, onUpdate }: AdminOwnershipManagerProps) => {
  const [claims, setClaims] = useState<RestaurantClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [claimOnBehalfData, setClaimOnBehalfData] = useState({
    businessEmail: '',
    businessPhone: '',
    fullName: '',
    notes: ''
  });

  useEffect(() => {
    fetchClaims();
  }, [restaurant.id]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      
      const { data: claimsData, error } = await supabase
        .from('claims')
        .select(`
          *,
          profiles(full_name)
        `)
        .eq('restaurant_id', restaurant.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching claims:', error);
        toast.error('Failed to fetch claims');
        return;
      }

      // Type assertion to handle the Supabase result properly
      const typedClaims = (claimsData || []).map(claim => ({
        ...claim,
        profiles: Array.isArray(claim.profiles) && claim.profiles.length > 0 
          ? claim.profiles[0] 
          : claim.profiles || null
      })) as RestaurantClaim[];

      setClaims(typedClaims);
    } catch (error) {
      console.error('Error in fetchClaims:', error);
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  const approveClaim = async (claimId: string, userId: string) => {
    if (!confirm('Are you sure you want to approve this claim? This will give the user ownership of the restaurant.')) {
      return;
    }

    setProcessingId(claimId);
    try {
      // Update the claim status to approved
      const { error: claimError } = await supabase
        .from('claims')
        .update({ 
          status: 'approved',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error approving claim:', claimError);
        toast.error('Failed to approve claim');
        return;
      }

      // Update restaurant status with verification
      const { error: restaurantError } = await supabase
        .from('spots')
        .update({
          claim_status: 'verified',
          owner_id: userId,
          is_verified: true,
          is_halaal_certified: true // Set to true when approving claim
        })
        .eq('id', restaurant.id);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        toast.error('Failed to update restaurant status');
        return;
      }

      // Add user role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'restaurant_owner',
          restaurant_id: restaurant.id
        });

      if (roleError) {
        console.error('Error adding user role:', roleError);
      }

      toast.success('Claim approved successfully');
      fetchClaims();
      onUpdate();
    } catch (error) {
      console.error('Error approving claim:', error);
      toast.error('Failed to approve claim');
    } finally {
      setProcessingId(null);
    }
  };

  const rejectClaim = async (claimId: string) => {
    const reason = prompt('Please provide a reason for rejection (optional):');
    
    setProcessingId(claimId);
    try {
      const { error } = await supabase
        .from('claims')
        .update({ 
          status: 'rejected',
          rejection_reason: reason || null,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', claimId);

      if (error) {
        console.error('Error rejecting claim:', error);
        toast.error('Failed to reject claim');
        return;
      }

      toast.success('Claim rejected');
      fetchClaims();
      onUpdate();
    } catch (error) {
      console.error('Error rejecting claim:', error);
      toast.error('Failed to reject claim');
    } finally {
      setProcessingId(null);
    }
  };

  const revokeApprovedClaim = async () => {
    if (!confirm('Are you sure you want to revoke the current ownership? This will allow new claims to be submitted.')) {
      return;
    }

    setProcessingId('revoke');
    try {
      // Update all approved claims to revoked
      const { error: claimError } = await supabase
        .from('claims')
        .update({ 
          status: 'revoked',
          reviewed_at: new Date().toISOString()
        })
        .eq('restaurant_id', restaurant.id)
        .eq('status', 'approved');

      if (claimError) {
        console.error('Error revoking claims:', claimError);
        toast.error('Failed to revoke ownership');
        return;
      }

      // Update restaurant status
      const { error: restaurantError } = await supabase
        .from('spots')
        .update({
          claim_status: 'unclaimed',
          owner_id: null,
          is_verified: false,
          is_halaal_certified: false
        })
        .eq('id', restaurant.id);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        toast.error('Failed to update restaurant status');
        return;
      }

      // Remove user roles
      const { error: roleError } = await supabase
        .from('user_roles')
        .delete()
        .eq('restaurant_id', restaurant.id)
        .eq('role', 'restaurant_owner');

      if (roleError) {
        console.error('Error removing user roles:', roleError);
      }

      toast.success('Ownership revoked successfully');
      fetchClaims();
      onUpdate();
    } catch (error) {
      console.error('Error revoking ownership:', error);
      toast.error('Failed to revoke ownership');
    } finally {
      setProcessingId(null);
    }
  };

  const claimOnBehalf = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!claimOnBehalfData.businessEmail || !claimOnBehalfData.businessPhone || !claimOnBehalfData.fullName) {
      toast.error('Please fill in all required fields');
      return;
    }

    setProcessingId('claim');
    try {
      // Create a claim record for admin management
      const { error: claimError } = await supabase
        .from('claims')
        .insert([{
          restaurant_id: restaurant.id,
          user_id: (await supabase.auth.getUser()).data.user?.id, // Admin user as placeholder
          business_email: claimOnBehalfData.businessEmail,
          business_phone: claimOnBehalfData.businessPhone,
          status: 'admin_claimed',
          halaal_certificate_url: 'admin-claimed', // Placeholder
          additional_notes: `Admin claimed on behalf of: ${claimOnBehalfData.fullName}. Notes: ${claimOnBehalfData.notes}`
        }]);

      if (claimError) {
        console.error('Error creating claim:', claimError);
        toast.error('Failed to create claim record');
        return;
      }

      // Update restaurant status
      const { error: restaurantError } = await supabase
        .from('spots')
        .update({
          claim_status: 'pending_verification',
          email: claimOnBehalfData.businessEmail,
          phone: claimOnBehalfData.businessPhone
        })
        .eq('id', restaurant.id);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        toast.error('Failed to update restaurant');
        return;
      }

      toast.success('Restaurant claimed on behalf of owner. They will need to upload verification documents.');
      setClaimOnBehalfData({
        businessEmail: '',
        businessPhone: '',
        fullName: '',
        notes: ''
      });
      fetchClaims();
      onUpdate();
    } catch (error) {
      console.error('Error claiming on behalf:', error);
      toast.error('Failed to claim restaurant');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'revoked':
        return <Badge variant="destructive">Revoked</Badge>;
      case 'admin_claimed':
        return <Badge className="bg-blue-100 text-blue-800">Admin Claimed</Badge>;
      case 'pending':
        return <Badge variant="outline" className="border-yellow-300 text-yellow-700">Pending</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const currentApprovedClaim = claims.find(claim => claim.status === 'approved');
  const isCurrentlyOwned = restaurant.claim_status === 'verified' && restaurant.owner_id;

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 rounded"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Current Ownership Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  Status: <span className="ml-2">{restaurant.claim_status}</span>
                </p>
                {restaurant.owner_id && (
                  <p className="text-sm text-gray-600">Owner ID: {restaurant.owner_id}</p>
                )}
              </div>
              
              {(isCurrentlyOwned || currentApprovedClaim) && (
                <Button
                  onClick={revokeApprovedClaim}
                  disabled={processingId === 'revoke'}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  <UserX className="h-4 w-4" />
                  {processingId === 'revoke' ? 'Revoking...' : 'Revoke Ownership'}
                </Button>
              )}
            </div>

            {!isCurrentlyOwned && !currentApprovedClaim && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <p className="text-yellow-800 font-medium">Restaurant is available for claiming</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Claim on Behalf of Owner
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={claimOnBehalf} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Owner Full Name</label>
                <Input
                  value={claimOnBehalfData.fullName}
                  onChange={(e) => setClaimOnBehalfData({...claimOnBehalfData, fullName: e.target.value})}
                  placeholder="Enter owner's full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Business Email</label>
                <Input
                  type="email"
                  value={claimOnBehalfData.businessEmail}
                  onChange={(e) => setClaimOnBehalfData({...claimOnBehalfData, businessEmail: e.target.value})}
                  placeholder="owner@restaurant.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Business Phone</label>
                <Input
                  value={claimOnBehalfData.businessPhone}
                  onChange={(e) => setClaimOnBehalfData({...claimOnBehalfData, businessPhone: e.target.value})}
                  placeholder="+27123456789"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Additional Notes</label>
              <Textarea
                value={claimOnBehalfData.notes}
                onChange={(e) => setClaimOnBehalfData({...claimOnBehalfData, notes: e.target.value})}
                placeholder="Any additional notes about this claim..."
                rows={3}
              />
            </div>
            
            <Button
              type="submit"
              disabled={processingId === 'claim'}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {processingId === 'claim' ? 'Claiming...' : 'Claim on Behalf'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Claim History</CardTitle>
        </CardHeader>
        <CardContent>
          {claims.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No claims submitted for this restaurant</p>
            </div>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => (
                <div key={claim.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {claim.profiles?.full_name || 'Unknown User'}
                        </span>
                        {getStatusBadge(claim.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          <span>{claim.business_email}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          <span>{claim.business_phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="text-sm text-gray-500">
                        {new Date(claim.created_at).toLocaleDateString()}
                      </div>
                      {claim.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => approveClaim(claim.id, claim.user_id)}
                            disabled={processingId === claim.id}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {processingId === claim.id ? 'Processing...' : 'Approve'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => rejectClaim(claim.id)}
                            disabled={processingId === claim.id}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOwnershipManager;
