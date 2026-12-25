
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  Store, 
  Menu, 
  Megaphone, 
  MessageSquare, 
  BarChart3, 
  Users, 
  CreditCard, 
  Settings
} from 'lucide-react';

// Dashboard component imports
import RestaurantHomeTab from './RestaurantHomeTab';
import RestaurantProfileTab from './RestaurantProfileTab';
import MenuManager from './MenuManager';
import ReviewsManager from './ReviewsManager';
import AnalyticsManager from './AnalyticsManager';
import StaffManager from './StaffManager';
import PromotionsManager from './PromotionsManager';
import PaymentsManager from './PaymentsManager';
import SettingsManager from './SettingsManager';

interface RestaurantDashboardTabsProps {
  restaurant: any;
}

const RestaurantDashboardTabs = ({ restaurant }: RestaurantDashboardTabsProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Extract tab from URL path
  const pathParts = location.pathname.split('/');
  const urlTab = pathParts[pathParts.length - 1];
  
  // Map URL segments to tab values
  const getTabFromUrl = () => {
    if (urlTab === id || urlTab === 'home') return 'home';
    if (urlTab === 'restaurant') return 'restaurant';
    if (urlTab === 'menu') return 'menu';
    if (urlTab === 'promotions') return 'promotions';
    if (urlTab === 'reviews') return 'reviews';
    if (urlTab === 'analytics') return 'analytics';
    if (urlTab === 'staff') return 'staff';
    if (urlTab === 'payments') return 'payments';
    if (urlTab === 'settings') return 'settings';
    return 'home'; // default
  };

  const [activeTab, setActiveTab] = useState(getTabFromUrl());

  // Update activeTab when URL changes
  useEffect(() => {
    setActiveTab(getTabFromUrl());
  }, [location.pathname]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    // Navigate to the appropriate URL
    const basePath = `/restaurant-dashboard/${id}`;
    if (value === 'home') {
      navigate(basePath);
    } else {
      navigate(`${basePath}/${value}`);
    }
  };

  const hasFeature = (feature: string): boolean => {
    if (!restaurant?.subscription_tier) return false;
    
    const basicFeatures = ['home', 'restaurant', 'menu', 'reviews'];
    const premiumFeatures = ['promotions', 'analytics', 'staff'];
    const enterpriseFeatures = ['payments', 'settings'];

    if (basicFeatures.includes(feature)) return true;
    if (restaurant.subscription_tier === 'premium' && premiumFeatures.includes(feature)) return true;
    if (restaurant.subscription_tier === 'enterprise' && enterpriseFeatures.includes(feature)) return true;
    
    return false;
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'home':
        return <RestaurantHomeTab restaurant={restaurant} />;
      case 'restaurant':
        return <RestaurantProfileTab restaurant={restaurant} />;
      case 'menu':
        return <MenuManager restaurant={restaurant} />;
      case 'promotions':
        return hasFeature('promotions') ? <PromotionsManager restaurant={restaurant} /> : <UpgradePrompt feature="Promotions" tier="Premium" />;
      case 'reviews':
        return <ReviewsManager restaurant={restaurant} />;
      case 'analytics':
        return hasFeature('analytics') ? <AnalyticsManager restaurant={restaurant} analyticsData={[]} hasFeature={hasFeature} /> : <UpgradePrompt feature="Analytics" tier="Premium" />;
      case 'staff':
        return hasFeature('staff') ? <StaffManager restaurant={restaurant} /> : <UpgradePrompt feature="Staff & Tipping" tier="Premium" />;
      case 'payments':
        return hasFeature('payments') ? <PaymentsManager restaurant={restaurant} subscription={null} /> : <UpgradePrompt feature="Payments & Subscriptions" tier="Enterprise" />;
      case 'settings':
        return hasFeature('settings') ? <SettingsManager restaurant={restaurant} /> : <UpgradePrompt feature="Settings" tier="Enterprise" />;
      default:
        return <RestaurantHomeTab restaurant={restaurant} />;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-9 mb-6">
          <TabsTrigger value="home" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Home
          </TabsTrigger>
          <TabsTrigger value="restaurant" className="flex items-center gap-2">
            <Store className="h-4 w-4" />
            My Restaurant
          </TabsTrigger>
          <TabsTrigger value="menu" className="flex items-center gap-2">
            <Menu className="h-4 w-4" />
            Menu Manager
          </TabsTrigger>
          <TabsTrigger 
            value="promotions" 
            className="flex items-center gap-2"
            disabled={!hasFeature('promotions')}
          >
            <Megaphone className="h-4 w-4" />
            Promotions
            {!hasFeature('promotions') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger value="reviews" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Reviews
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="flex items-center gap-2"
            disabled={!hasFeature('analytics')}
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
            {!hasFeature('analytics') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="staff" 
            className="flex items-center gap-2"
            disabled={!hasFeature('staff')}
          >
            <Users className="h-4 w-4" />
            Staff & Tipping
            {!hasFeature('staff') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="payments" 
            className="flex items-center gap-2"
            disabled={!hasFeature('payments')}
          >
            <CreditCard className="h-4 w-4" />
            Payments & Subscriptions
            {!hasFeature('payments') && <Badge variant="secondary" className="ml-1 text-xs">Ent</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="settings" 
            className="flex items-center gap-2"
            disabled={!hasFeature('settings')}
          >
            <Settings className="h-4 w-4" />
            Settings
            {!hasFeature('settings') && <Badge variant="secondary" className="ml-1 text-xs">Ent</Badge>}
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          {getTabContent()}
        </div>
      </Tabs>
    </div>
  );
};

// Upgrade Prompt Component
const UpgradePrompt = ({ feature, tier }: { feature: string; tier: string }) => {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature} - {tier} Feature</h3>
      <p className="text-gray-600 mb-6">
        Upgrade to {tier} to access {feature.toLowerCase()} and unlock more powerful tools for your restaurant.
      </p>
      <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg">
        Upgrade to {tier}
      </button>
    </div>
  );
};

export default RestaurantDashboardTabs;
