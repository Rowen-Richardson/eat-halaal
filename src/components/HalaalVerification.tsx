
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, CheckCircle, XCircle, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface HalaalVerificationProps {
  restaurantId: string;
  currentStatus?: string;
  currentCertificateUrl?: string;
  onStatusUpdate?: () => void;
}

const HalaalVerification = ({ 
  restaurantId, 
  currentStatus = 'pending',
  currentCertificateUrl,
  onStatusUpdate 
}: HalaalVerificationProps) => {
  const [uploading, setUploading] = useState(false);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'verified':
        return 'Halaal Certified';
      case 'rejected':
        return 'Verification Rejected';
      default:
        return 'Pending Verification';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleFileUpload = async () => {
    if (!certificateFile) {
      toast.error('Please select a certificate file');
      return;
    }

    setUploading(true);
    try {
      // Upload file to storage (would need storage bucket configured)
      const fileExt = certificateFile.name.split('.').pop();
      const fileName = `${restaurantId}-certificate-${Date.now()}.${fileExt}`;
      
      // For now, we'll just update the restaurant with a placeholder URL
      // In a real implementation, you'd upload to Supabase Storage first
      const { error } = await supabase
        .from('spots')
        .update({
          halaal_certificate_image_url: fileName,
          verification_status: 'pending'
        })
        .eq('id', restaurantId);

      if (error) throw error;

      toast.success('Halaal certificate uploaded for verification');
      onStatusUpdate?.();
    } catch (error) {
      console.error('Error uploading certificate:', error);
      toast.error('Failed to upload certificate');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Halaal Verification</span>
          <Badge className={getStatusColor(currentStatus)}>
            {getStatusIcon(currentStatus)}
            <span className="ml-1">{getStatusText(currentStatus)}</span>
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {currentStatus === 'verified' ? (
          <div className="text-green-700 bg-green-50 p-4 rounded-lg">
            <p>✅ Your restaurant is verified as Halaal certified!</p>
            {currentCertificateUrl && (
              <a 
                href={currentCertificateUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm mt-2 block"
              >
                View Certificate
              </a>
            )}
          </div>
        ) : currentStatus === 'rejected' ? (
          <div className="text-red-700 bg-red-50 p-4 rounded-lg">
            <p>❌ Verification was rejected. Please upload a valid Halaal certificate.</p>
          </div>
        ) : (
          <div className="text-yellow-700 bg-yellow-50 p-4 rounded-lg">
            <p>⏳ Your certificate is under review. This typically takes 1-2 business days.</p>
          </div>
        )}

        {currentStatus !== 'verified' && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="certificate">Upload Halaal Certificate</Label>
              <Input
                id="certificate"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Accepted formats: JPG, PNG, PDF (max 5MB)
              </p>
            </div>

            <Button 
              onClick={handleFileUpload}
              disabled={uploading || !certificateFile}
              className="w-full"
            >
              {uploading ? (
                <>
                  <Upload className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Certificate
                </>
              )}
            </Button>
          </div>
        )}

        <div className="text-sm text-gray-600 space-y-2">
          <h4 className="font-medium">Requirements:</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Valid Halaal certification from recognized body</li>
            <li>Certificate must be current and not expired</li>
            <li>Clear, readable image or PDF</li>
            <li>Restaurant name must match certificate</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default HalaalVerification;
