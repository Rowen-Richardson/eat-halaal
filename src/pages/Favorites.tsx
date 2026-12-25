
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import FavoriteListCard from '@/components/FavoriteListCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Heart, Menu, Plus, Share, Edit, Check, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FavoriteList {
  id: string;
  name: string;
  description: string;
  created_at: string;
  isCollaborative?: boolean;
  collaborators?: number;
}

interface FavoriteRestaurant {
  id: string;
  list_id: string;
  visited: boolean;
  restaurants: {
    id: string;
    name: string;
    city: string;
    cuisine_type: string;
    average_rating: number;
    total_reviews: number;
    description: string;
    price_range: string;
  };
}

const Favorites = () => {
  const { user } = useAuth();
  const [lists, setLists] = useState<FavoriteList[]>([]);
  const [selectedList, setSelectedList] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<FavoriteRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [isCreatingList, setIsCreatingList] = useState(false);

  useEffect(() => {
    if (user) {
      fetchFavoriteLists();
    }
  }, [user]);

  useEffect(() => {
    if (selectedList) {
      fetchListRestaurants(selectedList);
    }
  }, [selectedList]);

  const fetchFavoriteLists = async () => {
    try {
      // Enhanced mock lists with collaboration features
      const mockLists = [
        { 
          id: '1', 
          name: 'Summer Eats', 
          description: 'Light and fresh options for hot days', 
          created_at: new Date().toISOString(),
          isCollaborative: false,
          collaborators: 0
        },
        { 
          id: '2', 
          name: 'Date Night', 
          description: 'Romantic dining spots for special occasions', 
          created_at: new Date().toISOString(),
          isCollaborative: true,
          collaborators: 2
        },
        { 
          id: '3', 
          name: 'Family Friendly', 
          description: 'Great places to bring the kids', 
          created_at: new Date().toISOString(),
          isCollaborative: false,
          collaborators: 0
        }
      ];
      setLists(mockLists);
      if (mockLists.length > 0) {
        setSelectedList(mockLists[0].id);
      }
    } catch (error) {
      console.error('Error fetching favorite lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchListRestaurants = async (listId: string) => {
    try {
      const { data, error } = await supabase
        .from('want_to_go')
        .select(`
          id,
          restaurants (
            id, 
            name, 
            city, 
            cuisine_type, 
            average_rating, 
            total_reviews,
            description,
            price_range
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform to match our structure
      const transformedData = (data || []).map(item => ({
        id: item.id,
        list_id: listId,
        visited: Math.random() > 0.5, // Random for demo
        restaurants: item.restaurants
      }));
      
      setRestaurants(transformedData);
    } catch (error) {
      console.error('Error fetching list restaurants:', error);
    }
  };

  const toggleVisited = (restaurantId: string) => {
    setRestaurants(prev => 
      prev.map(r => 
        r.id === restaurantId ? { ...r, visited: !r.visited } : r
      )
    );
  };

  const createNewList = async () => {
    if (!newListName.trim()) return;
    
    const newList = {
      id: String(Date.now()),
      name: newListName,
      description: newListDescription,
      created_at: new Date().toISOString(),
      isCollaborative: false,
      collaborators: 0
    };
    
    setLists(prev => [...prev, newList]);
    setNewListName('');
    setNewListDescription('');
    setIsCreatingList(false);
    setSelectedList(newList.id);
  };

  const handleShare = () => {
    // Mock share functionality
    navigator.clipboard.writeText(`Check out my favorite restaurants list: ${currentList?.name}`);
    alert('List link copied to clipboard! 📋');
  };

  const handleEdit = () => {
    alert('Edit functionality coming soon! ✏️');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your favorites</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentList = lists.find(l => l.id === selectedList);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex min-h-screen">
        <DashboardSidebar 
          userType="reviewer" 
          collapsed={sidebarCollapsed}
        />
        
        <div className="flex-1 overflow-hidden">
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">My Favorites</h1>
            <div></div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* List Selector */}
            <Card className="animate-fade-in">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-600" />
                    My Favorite Lists ({lists.length})
                  </CardTitle>
                  <Dialog open={isCreatingList} onOpenChange={setIsCreatingList}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        <Plus className="h-4 w-4 mr-2" />
                        New List
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New Favorites List</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          placeholder="List name (e.g., Date Night, Quick Bites)"
                          value={newListName}
                          onChange={(e) => setNewListName(e.target.value)}
                        />
                        <Input
                          placeholder="Description (optional)"
                          value={newListDescription}
                          onChange={(e) => setNewListDescription(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <Button onClick={createNewList} className="flex-1 bg-green-600 hover:bg-green-700">
                            Create List
                          </Button>
                          <Button variant="outline" onClick={() => setIsCreatingList(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {lists.map((list) => (
                    <Button
                      key={list.id}
                      variant={selectedList === list.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedList(list.id)}
                      className="flex items-center gap-2 animate-scale-in"
                    >
                      {list.name}
                      {list.isCollaborative && (
                        <Badge variant="secondary" className="text-xs">
                          <Users className="h-3 w-3 mr-1" />
                          {list.collaborators}
                        </Badge>
                      )}
                      {selectedList === list.id && <Check className="h-3 w-3" />}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Current List */}
            {currentList && (
              <Card className="animate-fade-in">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {currentList.name}
                        {currentList.isCollaborative && (
                          <Badge variant="outline" className="text-xs">
                            <Users className="h-3 w-3 mr-1" />
                            Collaborative
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        {currentList.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {restaurants.length} restaurants • {restaurants.filter(r => r.visited).length} visited • {restaurants.filter(r => !r.visited).length} want to go
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={handleShare}>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleEdit}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
                      ))}
                    </div>
                  ) : restaurants.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-medium text-gray-900 mb-2">No restaurants in this list yet</h3>
                      <p className="text-gray-600 mb-6">
                        Add restaurants to your "{currentList.name}" list to get started!
                      </p>
                      <Link to="/restaurants">
                        <Button className="bg-green-600 hover:bg-green-700">
                          Browse Restaurants
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <FavoriteListCard
                      restaurants={restaurants}
                      onToggleVisited={toggleVisited}
                      onShare={handleShare}
                      onEdit={handleEdit}
                    />
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Favorites;
