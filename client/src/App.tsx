import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/hooks/use-telegram";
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
import TestInvitation from "@/pages/TestInvitation";
import InvitationDemo from "@/pages/InvitationDemo";
import PartnerProfile from "@/pages/PartnerProfile";
import Profile from "@/pages/ProfileNew";
import ProfileTimeline from "@/pages/ProfileTimeline";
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
import JourneyGuide from "@/pages/JourneyGuide";
import Auth from "@/pages/Auth";
import Wallet from "@/pages/Wallet";

function Router() {
  return (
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
      <Route path="/test-invitation" component={TestInvitation} />
      <Route path="/demo" component={InvitationDemo} />
      <Route path="/partner-profile" component={PartnerProfile} />
      <Route path="/profile" component={Profile} />
      <Route path="/profile-timeline" component={ProfileTimeline} />
      <Route path="/wallet" component={Wallet} />
      <Route component={NotFound} />
    </Switch>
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
