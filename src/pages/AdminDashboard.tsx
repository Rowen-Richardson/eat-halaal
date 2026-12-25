
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Store, Copy, Settings, Shield, BadgeCheck, Clock, CheckCircle } from 'lucide-react';
import DuplicateManager from '@/components/DuplicateManager';
import AdminPanel from '@/components/AdminPanel';
import AdminClaimsManager from '@/components/AdminClaimsManager';
import RestaurantVerificationManager from '@/components/RestaurantVerificationManager';
import AdminRestaurantManager from '@/components/AdminRestaurantManager';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchClaimsCounts();
    }
  }, [user]);

  const fetchClaimsCounts = async () => {
    try {
      // Get pending claims count
      const { count: pending } = await supabase
        .from('claims')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      // Get completed claims count (approved + rejected)
      const { count: completed } = await supabase
        .from('claims')
        .select('*', { count: 'exact', head: true })
        .in('status', ['approved', 'rejected']);

      setPendingCount(pending || 0);
      setCompletedCount(completed || 0);
    } catch (error) {
      console.error('Error fetching claims counts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">Please sign in to access the admin dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage restaurant ownership claims, verification, users, and system settings</p>
        </div>

        <Tabs defaultValue="restaurants" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="restaurants" className="flex items-center gap-2">
              <Store className="h-4 w-4" />
              Restaurants
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="verification" className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4" />
              Verification
            </TabsTrigger>
            <TabsTrigger value="duplicates" className="flex items-center gap-2">
              <Copy className="h-4 w-4" />
              Duplicates
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="restaurants">
            <Card>
              <CardHeader>
                <CardTitle>Restaurant Management</CardTitle>
                <p className="text-gray-600">Search, view, and edit all restaurants in the system</p>
              </CardHeader>
              <CardContent>
                <AdminRestaurantManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="applications">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-orange-200 bg-orange-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-orange-800">
                      <Clock className="h-5 w-5" />
                      System Status: {loading ? '...' : pendingCount > 0 ? 'Needs Review' : 'Healthy'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-800 mb-2">
                      {loading ? '...' : pendingCount}
                    </div>
                    <p className="text-orange-700 text-sm">
                      Restaurant ownership claims waiting for your review and approval.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-green-800">
                      <CheckCircle className="h-5 w-5" />
                      Pending Reviews
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-800 mb-2">
                      {loading ? '...' : completedCount}
                    </div>
                    <p className="text-green-700 text-sm">
                      Applications that have been approved or rejected with certificate expiry tracking.
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Restaurant Ownership Claims Management</CardTitle>
                  <p className="text-gray-600">Review and manage all restaurant ownership applications</p>
                </CardHeader>
                <CardContent>
                  <AdminClaimsManager />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="verification">
            <Card>
              <CardHeader>
                <CardTitle>Restaurant Verification</CardTitle>
              </CardHeader>
              <CardContent>
                <RestaurantVerificationManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="duplicates">
            <Card>
              <CardHeader>
                <CardTitle>Duplicate Restaurant Management</CardTitle>
              </CardHeader>
              <CardContent>
                <DuplicateManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <AdminPanel />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">System settings will be available here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
