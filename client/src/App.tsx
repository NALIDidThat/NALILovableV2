import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/hooks/use-telegram";
import BottomNavigation from "@/components/BottomNavigation";
import AppHeader from "@/components/AppHeader";
import { useEffect, useState } from "react";
import Home from "@/pages/Home";
import Signup from "@/pages/Signup";
import Congratulations from "@/pages/Congratulations";
import UserType from "@/pages/UserType";
import Interest from "@/pages/Interest";
import ChallengeAssignment from "@/pages/ChallengeAssignment";
import ActivityAssignment from "@/pages/ActivityAssignment";
import InvitePartner from "@/pages/InvitePartner";
import AccountabilityPartner from "@/pages/AccountabilityPartner";
import Dashboard from "@/pages/Dashboard";
import TestBot from "@/pages/TestBot";
import InvitationDemo from "@/pages/InvitationDemo";
import PartnerProfile from "@/pages/PartnerProfile";
import Profile from "@/pages/ProfileNew";
import ProfileTimeline from "@/pages/ProfileTimeline";
import Insights from "@/pages/Insights";
import NotFound from "@/pages/not-found";

// New comprehensive onboarding flow
import Welcome from "@/pages/onboarding/Welcome";
import OnboardingUserType from "@/pages/onboarding/UserType";
import AgeRange from "@/pages/onboarding/AgeRange";
import Location from "@/pages/onboarding/Location";
import Goals from "@/pages/onboarding/Goals";
import MotivationStyle from "@/pages/onboarding/MotivationStyle";
import PreferredTime from "@/pages/onboarding/PreferredTime";
import AvailableTime from "@/pages/onboarding/AvailableTime";
import Experience from "@/pages/onboarding/Experience";
import ChallengeLevel from "@/pages/onboarding/ChallengeLevel";
import WalletSetup from "@/pages/onboarding/WalletSetup";
import OnboardingComplete from "@/pages/onboarding/Complete";
import ActivitySelection from "@/pages/ActivitySelection";
import XPChallenges from "@/pages/XPChallenges";
import LocalNode from "@/pages/LocalNode";
import JourneyGuide from "@/pages/JourneyGuide";
import Auth from "@/pages/Auth";
import Wallet from "@/pages/Wallet";
import Achievements from "@/pages/Achievements";

function Router() {
  const [location] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated by looking for stored user ID
    const userId = localStorage.getItem('nali_user_id');
    setIsAuthenticated(!!userId);
  }, [location]);

  // Routes that should not show bottom navigation
  const noNavRoutes = [
    '/',
    '/signup',
    '/auth',
    '/onboarding/welcome',
    '/onboarding/user-type',
    '/onboarding/age-range',
    '/onboarding/location',
    '/onboarding/goals',
    '/onboarding/motivation-style',
    '/onboarding/preferred-time',
    '/onboarding/available-time',
    '/onboarding/experience',
    '/onboarding/challenge-level',
    '/onboarding/wallet-setup',
    '/onboarding/complete',
    '/user-type',
    '/interest',
    '/challenge-assignment',
    '/congratulations'
  ];

  // Routes that should not show header
  const noHeaderRoutes = [
    '/',
    '/signup',
    '/auth',
    '/onboarding/welcome',
    '/onboarding/user-type',
    '/onboarding/age-range',
    '/onboarding/location',
    '/onboarding/goals',
    '/onboarding/motivation-style',
    '/onboarding/preferred-time',
    '/onboarding/available-time',
    '/onboarding/experience',
    '/onboarding/challenge-level',
    '/onboarding/wallet-setup',
    '/onboarding/complete',
    '/user-type',
    '/interest',
    '/challenge-assignment',
    '/congratulations'
  ];

  const shouldShowBottomNav = isAuthenticated && !noNavRoutes.includes(location);
  const shouldShowHeader = isAuthenticated && !noHeaderRoutes.includes(location);

  return (
    <div className="relative">
      {/* Global Header */}
      {shouldShowHeader && <AppHeader />}
      
      <div className={shouldShowBottomNav ? 'pb-20' : ''}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/signup" component={Signup} />
          <Route path="/congratulations" component={Congratulations} />
          
          {/* New comprehensive onboarding flow */}
          <Route path="/onboarding/welcome" component={Welcome} />
          <Route path="/onboarding/user-type" component={OnboardingUserType} />
          <Route path="/onboarding/age-range" component={AgeRange} />
          <Route path="/onboarding/location" component={Location} />
          <Route path="/onboarding/goals" component={Goals} />
          <Route path="/onboarding/motivation-style" component={MotivationStyle} />
          <Route path="/onboarding/preferred-time" component={PreferredTime} />
          <Route path="/onboarding/available-time" component={AvailableTime} />
          <Route path="/onboarding/experience" component={Experience} />
          <Route path="/onboarding/challenge-level" component={ChallengeLevel} />
          <Route path="/onboarding/wallet-setup" component={WalletSetup} />
          <Route path="/onboarding/complete" component={OnboardingComplete} />
          
          {/* Activity Selection */}
          <Route path="/activity-selection" component={ActivitySelection} />
          <Route path="/xp-challenges" component={XPChallenges} />
          <Route path="/local-node" component={LocalNode} />
          <Route path="/journey-guide" component={JourneyGuide} />
          
          {/* Authentication */}
          <Route path="/auth" component={Auth} />
          
          {/* Legacy onboarding flow */}
          <Route path="/user-type" component={UserType} />
          <Route path="/interest" component={Interest} />
          <Route path="/challenge-assignment" component={ChallengeAssignment} />
          
          <Route path="/activity-assignment" component={ActivityAssignment} />
          <Route path="/invite-partner" component={InvitePartner} />
          <Route path="/accountability-partner" component={AccountabilityPartner} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/test-bot" component={TestBot} />

          <Route path="/demo" component={InvitationDemo} />
          <Route path="/partner-profile" component={PartnerProfile} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile-timeline" component={ProfileTimeline} />
          <Route path="/insights" component={Insights} />
          <Route path="/achievements" component={Achievements} />
          <Route path="/wallet" component={Wallet} />
          <Route component={NotFound} />
        </Switch>
      </div>
      
      {/* Conditionally render bottom navigation */}
      {shouldShowBottomNav && <BottomNavigation />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TelegramProvider>
        <TooltipProvider>
          <div className="max-w-md mx-auto bg-white min-h-screen relative overflow-hidden">
            <Toaster />
            <Router />
          </div>
        </TooltipProvider>
      </TelegramProvider>
    </QueryClientProvider>
  );
}

export default App;
