import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import FileUpload from '@/components/ui/file-upload';
import { toast } from 'sonner';
import { Shield, Upload, Calendar, Phone, Mail, FileText } from 'lucide-react';

const RestaurantClaimForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    businessEmail: '',
    businessPhone: '',
    halalCertificateUrl: '',
    proofOfOwnershipUrl: '',
    halalCertificateExpiryDate: '',
    additionalNotes: '',
    certificationBody: 'SANHA'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (field: string, file: File | null, url: string) => {
    setFormData(prev => ({ ...prev, [field]: url }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please log in to submit a claim');
      return;
    }

    if (!formData.businessEmail || !formData.businessPhone || !formData.halalCertificateUrl) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      // Get restaurant ID from URL params
      const urlParams = new URLSearchParams(window.location.search);
      const restaurantId = urlParams.get('restaurantId');
      
      if (!restaurantId) {
        toast.error('Restaurant ID is required');
        return;
      }

      console.log('Submitting claim for restaurant:', restaurantId);

      // First, update the restaurant status to "pending"
      const { error: restaurantUpdateError } = await supabase
        .from('spots')
        .update({ claim_status: 'pending' })
        .eq('id', restaurantId);

      if (restaurantUpdateError) {
        console.error('Error updating restaurant status:', restaurantUpdateError);
        toast.error('Failed to update restaurant status');
        return;
      }

      console.log('Restaurant status updated to pending');

      // Then submit the claim
      const claimData = {
        restaurant_id: restaurantId,
        user_id: user.id,
        business_email: formData.businessEmail,
        business_phone: formData.businessPhone,
        halaal_certificate_url: formData.halalCertificateUrl,
        proof_of_ownership_url: formData.proofOfOwnershipUrl || null,
        halaal_certificate_expiry_date: formData.halalCertificateExpiryDate || null,
        additional_notes: formData.additionalNotes || null,
        certification_body: formData.certificationBody,
        status: 'pending'
      };

      console.log('Submitting claim data:', claimData);

      const { error: claimError } = await supabase
        .from('claims')
        .insert([claimData]);

      if (claimError) {
        console.error('Claim submission error:', claimError);
        
        // If claim submission fails, revert restaurant status back to unclaimed
        await supabase
          .from('spots')
          .update({ claim_status: 'unclaimed' })
          .eq('id', restaurantId);
        
        toast.error(`Failed to submit claim: ${claimError.message}`);
        return;
      }

      console.log('Claim submitted successfully');
      toast.success('Restaurant claim submitted successfully! You will be notified once reviewed.');
      navigate('/restaurant-dashboard');
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Shield className="h-8 w-8 text-green-600 mr-3" />
          <h1 className="text-3xl font-bold text-gradient">Claim Your Restaurant</h1>
        </div>
        <p className="text-lg text-gray-600 mb-8">
          Verify your ownership and get access to restaurant management features
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restaurant Ownership Claim</CardTitle>
          <p className="text-gray-600">
            Please provide the required information to verify your restaurant ownership.
            All fields marked with * are required.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Business Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="businessEmail" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Business Email *
                </Label>
                <Input
                  id="businessEmail"
                  type="email"
                  placeholder="restaurant@example.com"
                  value={formData.businessEmail}
                  onChange={(e) => handleInputChange('businessEmail', e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="businessPhone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Business Phone *
                </Label>
                <Input
                  id="businessPhone"
                  type="tel"
                  placeholder="+27 11 123 4567"
                  value={formData.businessPhone}
                  onChange={(e) => handleInputChange('businessPhone', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Certification Body */}
            <div className="space-y-2">
              <Label htmlFor="certificationBody">Halaal Certification Body *</Label>
              <Select 
                value={formData.certificationBody} 
                onValueChange={(value) => handleInputChange('certificationBody', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select certification body" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SANHA">SANHA (South African National Halaal Authority)</SelectItem>
                  <SelectItem value="MJC">MJC (Muslim Judicial Council)</SelectItem>
                  <SelectItem value="NIHT">NIHT (National Independent Halaal Trust)</SelectItem>
                  <SelectItem value="ICSA">ICSA (Islamic Council of South Africa)</SelectItem>
                  <SelectItem value="NHIF">NHIF (National Halaal Industry Forum)</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Halaal Certificate Upload */}
            <div className="space-y-2">
              <FileUpload
                id="halalCertificate"
                label="Halaal Certificate *"
                description="Upload your current halaal certificate (Image or PDF, max 5MB)"
                accept="image/*,.pdf"
                value={formData.halalCertificateUrl}
                onChange={(file, url) => handleFileUpload('halalCertificateUrl', file, url)}
                required
              />
            </div>

            {/* Certificate Expiry Date */}
            <div className="space-y-2">
              <Label htmlFor="expiryDate" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Certificate Expiry Date
              </Label>
              <Input
                id="expiryDate"
                type="date"
                value={formData.halalCertificateExpiryDate}
                onChange={(e) => handleInputChange('halalCertificateExpiryDate', e.target.value)}
              />
            </div>

            {/* Proof of Ownership */}
            <div className="space-y-2">
              <FileUpload
                id="proofOfOwnership"
                label="Proof of Ownership (Optional)"
                description="Business license, lease agreement, or other ownership documents"
                accept="image/*,.pdf"
                value={formData.proofOfOwnershipUrl}
                onChange={(file, url) => handleFileUpload('proofOfOwnershipUrl', file, url)}
              />
            </div>

            {/* Additional Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any additional information that might help verify your ownership..."
                value={formData.additionalNotes}
                onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/restaurants')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || !formData.businessEmail || !formData.businessPhone || !formData.halalCertificateUrl}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {loading ? 'Submitting...' : 'Submit Claim'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-blue-900 mb-4">What happens next?</h3>
          <div className="space-y-2 text-blue-700">
            <p>• Our team will review your submission within 2-3 business days</p>
            <p>• We'll verify your halaal certification and ownership documents</p>
            <p>• You'll receive an email notification once your claim is processed</p>
            <p>• Upon approval, you'll gain access to restaurant management features</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantClaimForm;
