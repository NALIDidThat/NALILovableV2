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
import Profile from "@/pages/Profile";
import NALIDashboard from "@/pages/NALIDashboard";
import OnboardingFlow from "@/pages/OnboardingFlow";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={NALIDashboard} />
      <Route path="/signup" component={Signup} />
      <Route path="/congratulations" component={Congratulations} />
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
      <Route path="/nali-dashboard" component={NALIDashboard} />
      <Route path="/onboarding" component={OnboardingFlow} />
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
