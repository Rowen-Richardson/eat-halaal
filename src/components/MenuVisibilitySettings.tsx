
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Settings, Save } from 'lucide-react';
import { toast } from 'sonner';

interface MenuVisibilitySettingsProps {
  restaurantId: string;
}

interface VisibilitySettings {
  [key: string]: boolean;
  appetizers: boolean;
  mains: boolean;
  desserts: boolean;
  beverages: boolean;
  specials: boolean;
  sides: boolean;
}

const MenuVisibilitySettings = ({ restaurantId }: MenuVisibilitySettingsProps) => {
  const [settings, setSettings] = useState<VisibilitySettings>({
    appetizers: true,
    mains: true,
    desserts: true,
    beverages: true,
    specials: true,
    sides: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (restaurantId) {
      fetchSettings();
    }
  }, [restaurantId]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('spots_with_verification')
        .select('menu_sections_visibility')
        .eq('id', restaurantId)
        .single();

      if (error) throw error;

      if (data?.menu_sections_visibility && typeof data.menu_sections_visibility === 'object') {
        const visibilityData = data.menu_sections_visibility as Record<string, boolean>;
        setSettings(prevSettings => ({
          ...prevSettings,
          ...visibilityData
        }));
      }
    } catch (error) {
      console.error('Error fetching menu visibility settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('spots')
        .update({ menu_sections_visibility: settings as any })
        .eq('id', restaurantId);

      if (error) throw error;

      toast.success('Menu visibility settings updated successfully!');
    } catch (error) {
      console.error('Error saving menu visibility settings:', error);
      toast.error('Failed to update settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (section: keyof VisibilitySettings) => {
    setSettings(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const sections = [
    { key: 'appetizers' as const, label: 'Appetizers & Starters' },
    { key: 'mains' as const, label: 'Main Courses' },
    { key: 'desserts' as const, label: 'Desserts' },
    { key: 'beverages' as const, label: 'Beverages' },
    { key: 'specials' as const, label: 'Daily Specials' },
    { key: 'sides' as const, label: 'Sides & Extras' }
  ];

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Menu Section Visibility
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-6 w-12 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Menu Section Visibility
        </CardTitle>
        <p className="text-sm text-gray-600">
          Control which menu sections are visible to customers
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.key} className="flex items-center justify-between">
              <Label htmlFor={section.key} className="cursor-pointer">
                {section.label}
              </Label>
              <Switch
                id={section.key}
                checked={settings[section.key]}
                onCheckedChange={() => handleToggle(section.key)}
              />
            </div>
          ))}
          
          <div className="pt-4 border-t">
            <Button onClick={saveSettings} disabled={saving} className="w-full">
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MenuVisibilitySettings;
