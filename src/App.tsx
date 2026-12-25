
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from '@/contexts/AuthContext';
import Index from "@/pages/Index";
import Restaurants from "@/pages/Restaurants";
import RestaurantDetails from "@/pages/RestaurantDetails";
import AddRestaurant from "@/pages/AddRestaurant";
import EditRestaurant from "@/pages/EditRestaurant";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import RestaurantOwnerDashboard from "@/pages/RestaurantOwnerDashboard";
import RestaurantManagementDashboard from "@/pages/RestaurantManagementDashboard";
import MenuManagementDashboard from "@/pages/MenuManagementDashboard";
import ReviewerDashboard from "@/pages/ReviewerDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminSetup from "@/pages/AdminSetup";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import ProfileSettings from "@/pages/ProfileSettings";
import UserProfile from "@/pages/UserProfile";
import MyReviews from "@/pages/MyReviews";
import Favorites from "@/pages/Favorites";
import ClaimRestaurant from "@/pages/ClaimRestaurant";
import ClaimRestaurantSearch from "@/pages/ClaimRestaurantSearch";
import RestaurantAnalytics from "@/pages/RestaurantAnalytics";
import ReviewManagement from "@/pages/ReviewManagement";
import MenuManagement from "@/pages/MenuManagement";
import PromotionsManager from "@/pages/PromotionsManager";
import FoodieLevels from "@/pages/FoodieLevels";
import NotFound from "@/pages/NotFound";
import Pricing from "@/pages/Pricing";
import RecoveryRedirect from "@/components/RecoveryRedirect";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <BrowserRouter>
            <RecoveryRedirect />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/restaurant/:id" element={<RestaurantDetails />} />
              <Route path="/add-restaurant" element={<AddRestaurant />} />
              <Route path="/edit-restaurant/:id" element={<EditRestaurant />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/restaurant-dashboard" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant/:id/dashboard" element={<RestaurantManagementDashboard />} />
              <Route path="/restaurant-management-dashboard" element={<RestaurantManagementDashboard />} />
              <Route path="/menu-management-dashboard" element={<MenuManagementDashboard />} />
              <Route path="/reviewer-dashboard" element={<ReviewerDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/admin-setup" element={<AdminSetup />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/profile-settings" element={<ProfileSettings />} />
              <Route path="/user/:id" element={<UserProfile />} />
              <Route path="/my-reviews" element={<MyReviews />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/claim-restaurant/:id" element={<ClaimRestaurant />} />
              <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
              <Route path="/restaurant-analytics" element={<RestaurantAnalytics />} />
              <Route path="/review-management" element={<ReviewManagement />} />
              <Route path="/menu-management" element={<MenuManagement />} />
              <Route path="/promotions-manager" element={<PromotionsManager />} />
              <Route path="/foodie-levels" element={<FoodieLevels />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
