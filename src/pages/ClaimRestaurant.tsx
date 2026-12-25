
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import FileUpload from '@/components/ui/file-upload';
import { toast } from 'sonner';
import { Shield, CheckCircle, AlertCircle, Clock, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { formatCuisineTypes, formatRestaurantType } from '@/utils/formatters';

const ClaimRestaurant = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [existingClaim, setExistingClaim] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  
  const [claimData, setClaimData] = useState({
    business_email: '',
    business_phone: '',
    proof_of_ownership_url: '',
    halaal_certificate_url: '',
    halaal_certificate_expiry_date: null as Date | null,
    certification_body: 'SANHA',
    additional_notes: ''
  });

  const [files, setFiles] = useState({
    proofOfOwnership: null as File | null,
    halaalCertificate: null as File | null
  });

  const [previews, setPreviews] = useState({
    proofOfOwnership: '',
    halaalCertificate: ''
  });

  const certificationBodies = [
    'SANHA',
    'MJC',
    'NIHT',
    'ICSA',
    'NHIF',
    'Community Certified',
    'Other'
  ];

  useEffect(() => {
    if (id && user) {
      fetchRestaurantAndClaim();
    }
  }, [id, user]);

  const fetchRestaurantAndClaim = async () => {
    try {
      console.log('Fetching restaurant with id:', id);
      
      // Fetch restaurant
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('spots')
        .select('*')
        .eq('id', id)
        .single();

      if (restaurantError) {
        console.error('Restaurant error:', restaurantError);
        throw restaurantError;
      }
      
      console.log('Restaurant data:', restaurantData);
      setRestaurant(restaurantData);

      // Check for existing claim
      const { data: claimData, error: claimError } = await supabase
        .from('claims')
        .select('*')
        .eq('restaurant_id', id)
        .eq('user_id', user?.id)
        .maybeSingle();

      if (claimError && claimError.code !== 'PGRST116') {
        console.error('Claim error:', claimError);
        throw claimError;
      }

      console.log('Existing claim data:', claimData);
      setExistingClaim(claimData);

      if (claimData) {
        setClaimData({
          business_email: claimData.business_email || '',
          business_phone: claimData.business_phone || '',
          proof_of_ownership_url: claimData.proof_of_ownership_url || '',
          halaal_certificate_url: claimData.halaal_certificate_url || '',
          halaal_certificate_expiry_date: claimData.halaal_certificate_expiry_date ? new Date(claimData.halaal_certificate_expiry_date) : null,
          certification_body: claimData.certification_body || 'SANHA',
          additional_notes: claimData.additional_notes || ''
        });

        // Set previews for existing images
        setPreviews({
          proofOfOwnership: claimData.proof_of_ownership_url || '',
          halaalCertificate: claimData.halaal_certificate_url || ''
        });
      }
    } catch (error) {
      console.error('Error fetching restaurant and claim:', error);
      toast.error('Restaurant not found');
      navigate('/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const uploadFileToStorage = async (file: File, bucket: string, path: string): Promise<string> => {
    console.log('Uploading file:', file.name, 'to bucket:', bucket, 'path:', path);
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Upload error:', error);
      throw error;
    }

    console.log('Upload successful:', data);

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    console.log('Public URL:', urlData.publicUrl);
    return urlData.publicUrl;
  };

  const handleClaim = async () => {
    console.log('Starting claim submission...');
    
    if (!user) {
      toast.error('Please sign in to claim this restaurant');
      return;
    }

    if (!claimData.business_email) {
      toast.error('Please provide a business email address');
      return;
    }

    if (claimData.certification_body !== 'Community Certified' && !files.halaalCertificate && !claimData.halaal_certificate_url) {
      toast.error('Please upload a Halaal certificate');
      return;
    }

    if (claimData.certification_body !== 'Community Certified' && !claimData.halaal_certificate_expiry_date) {
      toast.error('Please provide the Halaal certificate expiration date');
      return;
    }

    if (!claimData.certification_body) {
      toast.error('Please select a certification body');
      return;
    }

    setClaiming(true);
    setUploadingFiles(true);

    try {
      let updatedClaimData = { ...claimData };

      // Upload proof of ownership if provided
      if (files.proofOfOwnership) {
        console.log('Uploading proof of ownership...');
        const proofPath = `${user.id}/${id}/proof-of-ownership-${Date.now()}.${files.proofOfOwnership.name.split('.').pop()}`;
        const proofUrl = await uploadFileToStorage(files.proofOfOwnership, 'restaurant-documents', proofPath);
        updatedClaimData.proof_of_ownership_url = proofUrl;
        console.log('Proof of ownership uploaded:', proofUrl);
      }

      // Upload halaal certificate if provided
      if (files.halaalCertificate) {
        console.log('Uploading halaal certificate...');
        const halaalPath = `${user.id}/${id}/halaal-certificate-${Date.now()}.${files.halaalCertificate.name.split('.').pop()}`;
        const halaalUrl = await uploadFileToStorage(files.halaalCertificate, 'restaurant-documents', halaalPath);
        updatedClaimData.halaal_certificate_url = halaalUrl;
        console.log('Halaal certificate uploaded:', halaalUrl);
      }

      setUploadingFiles(false);

      console.log('Submitting claim with data:', updatedClaimData);

      const submitData = {
        ...updatedClaimData,
        halaal_certificate_expiry_date: updatedClaimData.halaal_certificate_expiry_date?.toISOString().split('T')[0]
      };

      if (existingClaim) {
        // Update existing claim
        const { error } = await supabase
          .from('claims')
          .update({
            ...submitData,
            status: 'pending',
            updated_at: new Date().toISOString()
          })
          .eq('id', existingClaim.id);

        if (error) {
          console.error('Update claim error:', error);
          throw error;
        }
        toast.success('Claim updated and resubmitted for review!');
      } else {
        // Create new claim
        const { error } = await supabase
          .from('claims')
          .insert({
            restaurant_id: id,
            user_id: user.id,
            ...submitData
          });

        if (error) {
          console.error('Insert claim error:', error);
          throw error;
        }
        toast.success('Restaurant claim submitted for verification!');
      }

      // Update restaurant claim status
      const { error: updateError } = await supabase
        .from('spots')
        .update({ claim_status: 'pending' })
        .eq('id', id);

      if (updateError) {
        console.error('Restaurant update error:', updateError);
      }

      navigate('/restaurant-dashboard');
    } catch (error: any) {
      console.error('Error submitting claim:', error);
      toast.error(`Failed to submit claim: ${error.message || 'Please try again.'}`);
    } finally {
      setClaiming(false);
      setUploadingFiles(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
            <Button onClick={() => navigate('/restaurants')}>
              Back to Restaurants
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show claim status if claim exists
  if (existingClaim && existingClaim.status !== 'rejected') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              {existingClaim.status === 'pending' && (
                <>
                  <Clock className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Claim Under Review</h2>
                  <p className="text-gray-600 mb-6">
                    Your claim for {restaurant.name} is currently being reviewed by our team. 
                    We'll notify you once a decision has been made.
                  </p>
                </>
              )}
              {existingClaim.status === 'approved' && (
                <>
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Claim Approved!</h2>
                  <p className="text-gray-600 mb-6">
                    Your claim for {restaurant.name} has been approved. You can now access the restaurant dashboard.
                  </p>
                  <Button 
                    onClick={() => navigate('/restaurant-dashboard')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Go to Restaurant Dashboard
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Claim Your Restaurant</h1>
          <p className="text-gray-600">
            Verify your ownership of {restaurant?.name} to unlock restaurant management features
          </p>
        </div>

        {existingClaim?.status === 'rejected' && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-medium text-red-900">Previous Claim Rejected</p>
                  <p className="text-sm text-red-700">
                    {existingClaim.rejection_reason || 'Please review your information and resubmit.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Restaurant Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                Restaurant Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Restaurant Image */}
                <div className="w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={`https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=200&fit=crop&crop=center`}
                    alt={restaurant?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg">{restaurant?.name}</h3>
                  <p className="text-gray-600">{restaurant?.address}, {restaurant?.city}</p>
                </div>
                
                {restaurant?.description && (
                  <div>
                    <p className="text-sm text-gray-500">About</p>
                    <p className="font-medium">{restaurant.description}</p>
                  </div>
                )}
                
                {restaurant?.phone && (
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium">{restaurant.phone}</p>
                  </div>
                )}
                
                <div>
                  <p className="text-sm text-gray-500">Cuisine Type</p>
                  <p className="font-medium">{formatCuisineTypes(restaurant?.cuisine_type)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Restaurant Type</p>
                  <p className="font-medium">{formatRestaurantType(restaurant?.restaurant_type)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Claim Form */}
          <Card>
            <CardHeader>
              <CardTitle>
                {existingClaim?.status === 'rejected' ? 'Resubmit Claim' : 'Verification Requirements'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="business_email">Business Contact Email *</Label>
                <Input
                  id="business_email"
                  type="email"
                  value={claimData.business_email}
                  onChange={(e) => setClaimData(prev => ({ ...prev, business_email: e.target.value }))}
                  placeholder="business@restaurant.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="business_phone">Business Phone Number</Label>
                <Input
                  id="business_phone"
                  type="tel"
                  value={claimData.business_phone}
                  onChange={(e) => setClaimData(prev => ({ ...prev, business_phone: e.target.value }))}
                  placeholder="+27 11 123 4567"
                />
              </div>

              <FileUpload
                id="proof_of_ownership"
                label="Proof of Ownership"
                description="Upload a clear photo showing your restaurant's exterior or interior"
                accept="image/*"
                value={previews.proofOfOwnership}
                onChange={(file, url) => {
                  setFiles(prev => ({ ...prev, proofOfOwnership: file }));
                  if (file) {
                    setPreviews(prev => ({ ...prev, proofOfOwnership: url }));
                  } else {
                    setPreviews(prev => ({ ...prev, proofOfOwnership: '' }));
                    setClaimData(prev => ({ ...prev, proof_of_ownership_url: '' }));
                  }
                }}
              />

              <FileUpload
                id="halaal_certificate"
                label="Halaal Certificate"
                description={claimData.certification_body === 'Community Certified' ? 'Optional: Valid Halaal certification from a recognized body' : 'Required: Valid Halaal certification from a recognized body'}
                accept="image/*"
                required={claimData.certification_body !== 'Community Certified'}
                value={previews.halaalCertificate}
                onChange={(file, url) => {
                  setFiles(prev => ({ ...prev, halaalCertificate: file }));
                  if (file) {
                    setPreviews(prev => ({ ...prev, halaalCertificate: url }));
                  } else {
                    setPreviews(prev => ({ ...prev, halaalCertificate: '' }));
                    setClaimData(prev => ({ ...prev, halaal_certificate_url: '' }));
                  }
                }}
              />

              <div>
                <Label htmlFor="certification_body">Certification Body *</Label>
                <Select
                  value={claimData.certification_body}
                  onValueChange={(value) => setClaimData(prev => ({ ...prev, certification_body: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select certification body" />
                  </SelectTrigger>
                  <SelectContent>
                    {certificationBodies.map(body => (
                      <SelectItem key={body} value={body}>
                        {body}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {claimData.certification_body !== 'Community Certified' && (
                <div>
                  <Label>Certificate Expiry Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !claimData.halaal_certificate_expiry_date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {claimData.halaal_certificate_expiry_date ? (
                          format(claimData.halaal_certificate_expiry_date, "PPP")
                        ) : (
                          <span>Pick expiration date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={claimData.halaal_certificate_expiry_date || undefined}
                        onSelect={(date) => setClaimData(prev => ({ ...prev, halaal_certificate_expiry_date: date || null }))}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              <div>
                <Label htmlFor="additional_notes">Additional Notes</Label>
                <Textarea
                  id="additional_notes"
                  value={claimData.additional_notes}
                  onChange={(e) => setClaimData(prev => ({ ...prev, additional_notes: e.target.value }))}
                  placeholder="Any additional information to help verify your claim..."
                  rows={3}
                />
              </div>

              <Button 
                onClick={handleClaim}
                disabled={claiming || uploadingFiles || !claimData.business_email || (claimData.certification_body !== 'Community Certified' && (!files.halaalCertificate && !claimData.halaal_certificate_url)) || (claimData.certification_body !== 'Community Certified' && !claimData.halaal_certificate_expiry_date) || !claimData.certification_body}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {uploadingFiles ? 'Uploading Documents...' : claiming ? 'Submitting...' : existingClaim?.status === 'rejected' ? 'Resubmit Claim' : 'Submit Claim for Verification'}
              </Button>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900 mb-1">What happens next?</p>
                    <ul className="text-blue-700 space-y-1">
                      <li>• Our team will review your submission within 2-3 business days</li>
                      <li>• You'll receive an email confirmation once verified</li>
                      <li>• Access to restaurant dashboard and management tools</li>
                      <li>• Ability to manage menus, view analytics, and more</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ClaimRestaurant;
