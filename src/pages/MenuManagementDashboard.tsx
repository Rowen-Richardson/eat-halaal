
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price?: number;
  category?: string;
  spice_level?: 'mild' | 'medium' | 'hot' | 'extra_hot';
  is_available: boolean;
  allergens?: string[];
  image_url?: string;
  restaurant_id: string;
  view_count: number;
  created_at: string;
  updated_at: string;
}

interface Restaurant {
  id: string;
  name: string;
}

const MenuManagementDashboard = () => {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [categories, setCategories] = useState<string[]>(['Appetizers', 'Mains', 'Desserts', 'Beverages']);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    spice_level: '' as 'mild' | 'medium' | 'hot' | 'extra_hot' | '',
    is_available: true,
    allergens: [] as string[],
    image_url: ''
  });

  useEffect(() => {
    if (user) {
      fetchUserRestaurants();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRestaurant) {
      fetchMenuItems();
    }
  }, [selectedRestaurant]);

  const fetchUserRestaurants = async () => {
    try {
      // Check for approved restaurant claims
      const { data: approvedClaims, error: claimsError } = await supabase
        .from('claims')
        .select('restaurants(id, name)')
        .eq('user_id', user?.id)
        .eq('status', 'approved');

      if (claimsError) throw claimsError;

      // Check for owned restaurants
      const { data: ownedRestaurants, error: ownedError } = await supabase
        .from('spots')
        .select('id, name')
        .eq('owner_id', user?.id);

      if (ownedError) throw ownedError;

      const allRestaurants = [
        ...(ownedRestaurants || []),
        ...(approvedClaims?.map(claim => claim.restaurants).filter(Boolean) || [])
      ];

      // Remove duplicates based on ID
      const uniqueRestaurants = allRestaurants.filter((restaurant, index, self) => 
        index === self.findIndex(r => r?.id === restaurant?.id)
      ).filter(Boolean) as Restaurant[];

      setRestaurants(uniqueRestaurants);
      
      if (uniqueRestaurants.length > 0) {
        setSelectedRestaurant(uniqueRestaurants[0].id);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      toast.error('Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    if (!selectedRestaurant) return;

    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', selectedRestaurant)
        .order('category', { ascending: true })
        .order('name', { ascending: true });

      if (error) throw error;

      setMenuItems(data || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      toast.error('Failed to fetch menu items');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      spice_level: '',
      is_available: true,
      allergens: [],
      image_url: ''
    });
    setEditingItem(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRestaurant) {
      toast.error('Please select a restaurant');
      return;
    }

    try {
      const itemData = {
        name: formData.name,
        description: formData.description || null,
        price: formData.price ? parseFloat(formData.price) : null,
        category: formData.category || null,
        spice_level: formData.spice_level || null,
        is_available: formData.is_available,
        allergens: formData.allergens,
        image_url: formData.image_url || null,
        restaurant_id: selectedRestaurant
      };

      if (editingItem) {
        const { error } = await supabase
          .from('menu_items')
          .update(itemData)
          .eq('id', editingItem.id);

        if (error) throw error;
        toast.success('Menu item updated successfully!');
      } else {
        const { error } = await supabase
          .from('menu_items')
          .insert([itemData]);

        if (error) throw error;
        toast.success('Menu item added successfully!');
      }

      resetForm();
      setIsAddDialogOpen(false);
      fetchMenuItems();
    } catch (error: any) {
      console.error('Error saving menu item:', error);
      toast.error(`Failed to save menu item: ${error.message}`);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price?.toString() || '',
      category: item.category || '',
      spice_level: (item.spice_level as 'mild' | 'medium' | 'hot' | 'extra_hot') || '',
      is_available: item.is_available,
      allergens: item.allergens || [],
      image_url: item.image_url || ''
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;

      toast.success('Menu item deleted successfully!');
      fetchMenuItems();
    } catch (error: any) {
      console.error('Error deleting menu item:', error);
      toast.error(`Failed to delete menu item: ${error.message}`);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: !item.is_available })
        .eq('id', item.id);

      if (error) throw error;

      toast.success(`Menu item ${!item.is_available ? 'enabled' : 'disabled'}`);
      fetchMenuItems();
    } catch (error: any) {
      console.error('Error updating availability:', error);
      toast.error(`Failed to update availability: ${error.message}`);
    }
  };

  const handleAllergenToggle = (allergen: string) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter(a => a !== allergen)
        : [...prev.allergens, allergen]
    }));
  };

  const commonAllergens = ['Nuts', 'Dairy', 'Eggs', 'Gluten', 'Soy', 'Shellfish', 'Fish'];

  const getSpiceLevelColor = (level?: string) => {
    switch (level) {
      case 'mild': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hot': return 'bg-orange-100 text-orange-800';
      case 'extra_hot': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSpiceLevelEmoji = (level?: string) => {
    switch (level) {
      case 'mild': return '🌶';
      case 'medium': return '🌶🌶';
      case 'hot': return '🌶🌶🌶';
      case 'extra_hot': return '🌶🌶🌶🌶';
      default: return '';
    }
  };

  const groupedMenuItems = menuItems.reduce((acc, item) => {
    const category = item.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Restaurants Found</h2>
        <p className="text-gray-600 mb-4">You need to have an approved restaurant claim to manage menus.</p>
        <Button onClick={() => window.location.href = '/claim-restaurant-search'}>
          Search & Claim Restaurant
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600">Manage your restaurant's menu items</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700" onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Menu Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Item Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter item name"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="price">Price (R)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the dish..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="spice_level">Spice Level</Label>
                  <Select
                    value={formData.spice_level}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, spice_level: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select spice level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mild">🌶 Mild</SelectItem>
                      <SelectItem value="medium">🌶🌶 Medium</SelectItem>
                      <SelectItem value="hot">🌶🌶🌶 Hot</SelectItem>
                      <SelectItem value="extra_hot">🌶🌶🌶🌶 Extra Hot</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Allergens</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {commonAllergens.map(allergen => (
                    <Badge
                      key={allergen}
                      variant={formData.allergens.includes(allergen) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handleAllergenToggle(allergen)}
                    >
                      {allergen}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="image_url">Image URL</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_available"
                  checked={formData.is_available}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_available: checked }))}
                />
                <Label htmlFor="is_available">Available for order</Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {restaurants.length > 1 && (
        <Card>
          <CardContent className="pt-6">
            <Label htmlFor="restaurant-select">Select Restaurant</Label>
            <Select value={selectedRestaurant} onValueChange={setSelectedRestaurant}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a restaurant" />
              </SelectTrigger>
              <SelectContent>
                {restaurants.map(restaurant => (
                  <SelectItem key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {Object.keys(groupedMenuItems).length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items yet</h3>
            <p className="text-gray-500 mb-4">Start building your menu by adding your first item</p>
            <Button onClick={() => setIsAddDialogOpen(true)} className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedMenuItems).map(([category, items]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{category}</span>
                  <Badge variant="outline">{items.length} items</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{item.name}</h4>
                          {item.spice_level && (
                            <Badge className={getSpiceLevelColor(item.spice_level)}>
                              {getSpiceLevelEmoji(item.spice_level)} {item.spice_level}
                            </Badge>
                          )}
                          {!item.is_available && (
                            <Badge variant="destructive">Unavailable</Badge>
                          )}
                        </div>
                        
                        {item.description && (
                          <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {item.price && <span className="font-medium">R{item.price}</span>}
                          {item.allergens && item.allergens.length > 0 && (
                            <span>Allergens: {item.allergens.join(', ')}</span>
                          )}
                          <span>{item.view_count} views</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleAvailability(item)}
                        >
                          {item.is_available ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuManagementDashboard;
