import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/hooks/use-telegram";
import BottomNavigation from "@/components/BottomNavigation";
import AppHeader from "@/components/AppHeader";
import { useEffect, useState } from "react";
import { useTelegram } from "@/hooks/use-telegram";
import Home from "@/pages/Home";
import Signup from "@/pages/Signup";
import Congratulations from "@/pages/Congratulations";
import UserType from "@/pages/UserType";
import Interest from "@/pages/Interest";
import ChallengeAssignment from "@/pages/ChallengeAssignment";

import ActivityHub from "@/pages/ActivityHubClean";
import CreateExperience from "@/pages/CreateExperience";
import InvitePartner from "@/pages/InvitePartner";
import AccountabilityPartner from "@/pages/AccountabilityPartner";
import Dashboard from "@/pages/DashboardNew";

import InvitationDemo from "@/pages/InvitationDemo";
import PartnerProfile from "@/pages/PartnerProfile";
import PartnershipDashboard from "@/pages/PartnershipDashboard";
import Profile from "@/pages/ProfileNew";
import ProfileTimeline from "@/pages/ProfileTimeline";
import Insights from "@/pages/Insights";
import Explore from "@/pages/Explore";
import JourneyDetail from "@/pages/JourneyDetail";
import ChallengeDetail from "@/pages/ChallengeDetail";
import JourneyTimeline from "@/pages/JourneyTimeline";

import WelcomeInvite from "@/pages/Welcome";

// Simple onboarding flow
import Welcome from "@/pages/onboarding/Welcome";
import ActivitySelection from "@/pages/ActivitySelection";
import XPChallenges from "@/pages/XPChallenges";
import JourneyGuide from "@/pages/JourneyGuide";
import Auth from "@/pages/Auth";
import Wallet from "@/pages/Wallet";
import Achievements from "@/pages/Achievements";
import MilestoneTracker from "@/pages/MilestoneTracker";
import TaskDetails from "@/pages/TaskDetails";
import AIAgent from "@/pages/AIAgent";
import MemoryGame from "@/pages/MemoryGame";
import WelcomeSequence from "@/pages/WelcomeSequence";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";
import SoundSettings from "@/pages/SoundSettings";
import ExperienceDetails from "@/pages/ExperienceDetails";
import PartnershipChat from "@/pages/PartnershipChat";
import PartnershipActivityFeed from "@/pages/PartnershipActivityFeed";
import PartnerMilestones from "@/pages/PartnerMilestones";
import CreateActivity from "@/pages/CreateActivity";
import ActivityShare from "@/pages/ActivityShare";
import GroupDashboard from "@/pages/GroupDashboard";
import OnboardingFlow from "@/pages/OnboardingFlow";
import Experience from "@/pages/onboarding/Experience";
import Location from "@/pages/onboarding/Location";
import ProfileSetup from "@/pages/onboarding/ProfileSetup";
import AuthPageOnboarding from "@/pages/onboarding/AuthPage";
import { WalletProvider } from "@/components/wallet/WalletProvider";
import { WalletThemeProvider } from "@/components/wallet/WalletThemeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";

function Router() {
  const [location] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { user: telegramUser, isReady } = useTelegram();

  useEffect(() => {
    // Check if user is authenticated by looking for stored user ID only
    // Telegram users must explicitly click login button
    const userId = localStorage.getItem('nali_user_id');
    setIsAuthenticated(!!userId);
  }, [location]);

  // Routes that should not show navigation (only initial onboarding and auth pages)
  const noNavRoutes = [
    '/',
    '/signup',
    '/auth',
    '/welcome-sequence',
    '/onboarding-flow',
    '/onboarding/quick-start',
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
    '/onboarding/complete'
  ];

  // Routes that should not show header (same as no nav routes)
  const noHeaderRoutes = [
    '/',
    '/signup',
    '/auth',
    '/welcome-sequence',
    '/onboarding-flow',
    '/onboarding/quick-start',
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
    '/onboarding/complete'
  ];

  const shouldShowBottomNav = isAuthenticated && !noNavRoutes.includes(location);
  const shouldShowHeader = isAuthenticated && !noHeaderRoutes.includes(location);

  return (
    <div className="relative">
      {/* Global Header */}
      {shouldShowHeader && <AppHeader />}
      
      <div className={`${shouldShowHeader ? 'pt-20' : ''} ${shouldShowBottomNav ? 'pb-20' : ''}`}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/signup" component={Signup} />
          <Route path="/congratulations" component={Congratulations} />
          
          {/* Welcome sequence for new users */}
          <Route path="/welcome-sequence" component={WelcomeSequence} />
          
          {/* Personalized onboarding flow */}
          <Route path="/onboarding-flow" component={OnboardingFlow} />
          
          {/* Simple onboarding flow */}
          <Route path="/onboarding/welcome" component={Welcome} />
          
          {/* Activity Selection */}
          <Route path="/activity-selection" component={ActivitySelection} />
          <Route path="/xp-challenges" component={XPChallenges} />

          <Route path="/journey-guide" component={JourneyGuide} />
          
          {/* Authentication */}
          <Route path="/auth" component={Auth} />
          
          {/* Individual onboarding steps */}
          <Route path="/onboarding/experience" component={Experience} />
          <Route path="/onboarding/location" component={Location} />
          <Route path="/onboarding/profile-setup" component={ProfileSetup} />
          <Route path="/onboarding/auth-page" component={AuthPageOnboarding} />
          
          {/* Legacy onboarding flow */}
          <Route path="/user-type" component={UserType} />
          <Route path="/interest" component={Interest} />
          <Route path="/challenge-assignment" component={ChallengeAssignment} />
          
          <Route path="/activity-assignment" component={ActivityHub} />
          <Route path="/create-experience" component={CreateExperience} />
          <Route path="/invite-partner" component={InvitePartner} />
          <Route path="/accountability-partner" component={AccountabilityPartner} />
          <Route path="/dashboard" component={Dashboard} />


          <Route path="/demo" component={InvitationDemo} />
          <Route path="/partner-profile" component={PartnerProfile} />
          <Route path="/partner-profile/:partnerId" component={PartnerProfile} />
          <Route path="/partnership" component={PartnershipDashboard} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile-timeline" component={ProfileTimeline} />
          <Route path="/insights" component={Insights} />
          <Route path="/explore" component={Explore} />
          <Route path="/create-activity" component={CreateActivity} />
          <Route path="/activity/:id" component={ActivityShare} />
          <Route path="/journey/:activityId" component={JourneyDetail} />
          <Route path="/challenge/:challengeId" component={ChallengeDetail} />
          <Route path="/milestone-tracker" component={MilestoneTracker} />
          <Route path="/achievements" component={Achievements} />
          <Route path="/milestones" component={MilestoneTracker} />
          <Route path="/task-details/:goalId?" component={TaskDetails} />
          <Route path="/ai-agent">
            {() => (
              <ErrorBoundary>
                <AIAgent />
              </ErrorBoundary>
            )}
          </Route>
          <Route path="/memory-game" component={MemoryGame} />
          <Route path="/partnership-chat">
            {() => (
              <ErrorBoundary>
                <PartnershipChat />
              </ErrorBoundary>
            )}
          </Route>
          <Route path="/partnership-activity" component={PartnershipActivityFeed} />
          <Route path="/partner-milestones" component={PartnerMilestones} />
          <Route path="/group-dashboard" component={GroupDashboard} />
          <Route path="/wallet" component={Wallet} />
          <Route path="/settings" component={Settings} />
          <Route path="/experience/:id" component={ExperienceDetails} />
          <Route path="/welcome/:inviteCode" component={WelcomeInvite} />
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
        <WalletProvider>
          <WalletThemeProvider>
            <TooltipProvider>
              <div className="max-w-md mx-auto bg-white min-h-screen relative overflow-hidden">
                <Toaster />
                <Router />
              </div>
            </TooltipProvider>
          </WalletThemeProvider>
        </WalletProvider>
      </TelegramProvider>
    </QueryClientProvider>
  );
}

export default App;
