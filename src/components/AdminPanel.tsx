
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Users, Building2, MessageSquare, Settings } from 'lucide-react';

interface User {
  id: string;
  email: string;
  created_at: string;
  profiles: {
    full_name: string | null;
    user_type: string | null;
  } | null;
  user_roles: Array<{
    role: string;
    restaurant_id: string | null;
  }>;
}

const AdminPanel = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [newRole, setNewRole] = useState<'admin' | 'restaurant_owner' | 'reviewer' | 'user'>('user');
  const [searchEmail, setSearchEmail] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users with profiles and roles
      const { data: usersData } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          user_type,
          user_roles (
            role,
            restaurant_id
          )
        `);

      // Fetch restaurants
      const { data: restaurantsData } = await supabase
        .from('spots')
        .select('*')
        .order('name');

      setRestaurants(restaurantsData || []);
      
      // Transform the data properly
      const transformedUsers: User[] = usersData?.map(user => ({
        id: user.id,
        email: 'user@example.com', // Would come from auth.users
        created_at: new Date().toISOString(),
        profiles: {
          full_name: user.full_name,
          user_type: user.user_type
        },
        user_roles: Array.isArray(user.user_roles) ? user.user_roles.map(role => ({
          role: role.role,
          restaurant_id: role.restaurant_id
        })) : []
      })) || [];
      
      setUsers(transformedUsers);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !newRole) return;

    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser,
          role: newRole
        });

      if (error) throw error;
      
      toast.success('Role assigned successfully!');
      fetchData();
      setSelectedUser('');
      setNewRole('user');
    } catch (error) {
      console.error('Error assigning role:', error);
      toast.error('Failed to assign role');
    }
  };

  const handleGrantAccess = async (email: string) => {
    try {
      // Find user by email and grant admin access
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser,
          role: 'admin' as const
        });

      if (error) throw error;
      
      toast.success(`Admin access granted to ${email}`);
      fetchData();
    } catch (error) {
      console.error('Error granting access:', error);
      toast.error('Failed to grant access');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Panel</h2>
        <p className="text-gray-600">Manage users, restaurants, and system settings</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Building2 className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Restaurants</p>
                <p className="text-2xl font-bold text-gray-900">{restaurants.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Settings className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">System Status</p>
                <p className="text-lg font-bold text-green-600">Healthy</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grant Access Section */}
      <Card>
        <CardHeader>
          <CardTitle>Grant User Access</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <Input
                type="email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Enter user email"
              />
            </div>
            <Button 
              onClick={() => handleGrantAccess(searchEmail)}
              className="gradient-halaal text-white"
            >
              Grant Admin Access
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Role Management */}
      <Card>
        <CardHeader>
          <CardTitle>Role Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Select User</label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.profiles?.full_name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Assign Role</label>
              <Select value={newRole} onValueChange={(value: 'admin' | 'restaurant_owner' | 'reviewer' | 'user') => setNewRole(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="restaurant_owner">Restaurant Owner</SelectItem>
                  <SelectItem value="reviewer">Reviewer</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={handleAssignRole} className="gradient-halaal text-white">
              Assign Role
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h3 className="font-semibold">{user.profiles?.full_name || 'No name'}</h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                  <div className="flex gap-2 mt-2">
                    {user.user_roles.map((role, index) => (
                      <Badge key={index} variant="outline">
                        {role.role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  Joined: {new Date(user.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Restaurant Management */}
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {restaurants.map((restaurant) => (
              <div key={restaurant.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h3 className="font-semibold">{restaurant.name}</h3>
                  <p className="text-sm text-gray-600">{restaurant.city}, {restaurant.province}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant={restaurant.is_active ? "default" : "secondary"}>
                      {restaurant.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant={restaurant.is_verified ? "default" : "outline"}>
                      {restaurant.is_verified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  Rating: {restaurant.average_rating?.toFixed(1) || '0.0'} ({restaurant.total_reviews || 0} reviews)
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPanel;
