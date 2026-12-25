
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, UserPlus } from 'lucide-react';

interface StaffManagerProps {
  restaurant: any;
}

const StaffManager = ({ restaurant }: StaffManagerProps) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            Staff & Tipping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <UserPlus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Add Your First Staff Member</h3>
            <p className="text-gray-600 mb-6">
              Add staff members and enable tipping to increase engagement
            </p>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Staff Member
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffManager;
