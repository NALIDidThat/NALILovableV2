import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Home, TrendingUp, Users, User } from "lucide-react";
import MilestoneTimeline from "@/components/MilestoneTimeline";
import ProgressCard from "@/components/ProgressCard";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const userId = localStorage.getItem('nali_user_id');

  useEffect(() => {
    if (!userId) {
      setLocation('/');
    }
  }, [userId, setLocation]);

  const { data: userActivity, isLoading } = useQuery({
    queryKey: [`/api/user-activity/user/${userId}`],
    enabled: !!userId,
  });

  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: partnershipData } = useQuery({
    queryKey: [`/api/partnerships/user/${userId}`],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!userActivity) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Activity</h2>
          <p className="text-gray-600 mb-4">You don't have an active activity yet.</p>
          <div className="space-y-2">
            <button
              onClick={() => setLocation('/activity-assignment')}
              className="block w-full text-white px-4 py-2 rounded-lg hover:opacity-90"
              style={{ backgroundColor: '#f20789' }}
            >
              Choose Your Activity
            </button>
            <button
              onClick={() => setLocation('/')}
              className="hover:underline"
              style={{ color: '#f20789' }}
            >
              Go back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const user = (userData as any)?.user || {};
  const activity = (userActivity as any)?.activity || {};
  const completions = (userActivity as any)?.completions || [];
  const milestones = (userActivity as any)?.milestones || [];

  // Calculate progress
  const totalMilestones = milestones.length;
  const completedMilestones = completions.length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  // Calculate days left based on activity duration
  const startDate = new Date((userActivity as any)?.startDate || Date.now());
  const activityDuration = activity?.estimatedDuration || 7; // default 7 days
  const endDate = new Date(startDate.getTime() + activityDuration * 24 * 60 * 60 * 1000);
  const today = new Date();
  const daysLeft = Math.max(0, Math.ceil((endDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)));

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary to-secondary p-6 text-white"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome, {user?.fullName?.split(' ')[0] || 'User'}!</h1>
            <p className="text-white/80">@{user?.username}</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <User className="text-white" size={24} />
          </div>
        </div>
        
        <div className="bg-white/10 rounded-2xl p-4">
          <h3 className="font-semibold mb-2">Current Challenge</h3>
          <p className="text-white/90 text-sm">{activity?.title || 'Daily Activity'}</p>
          <div className="mt-3 flex items-center space-x-2">
            <div className="flex-1 bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <span className="text-xs text-white/80">
              {completedMilestones}/{totalMilestones} milestones
            </span>
          </div>
        </div>
      </motion.div>

      {/* Milestone Timeline */}
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Your Progress Timeline</h3>
        <MilestoneTimeline 
          milestones={milestones} 
          completions={completions}
          userChallengeId={(userActivity as any)?.id || 0}
          startDate={startDate}
        />
      </div>

      {/* Stats Cards */}
      <div className="px-6 pb-6">
        <div className="grid grid-cols-2 gap-4">
          <ProgressCard
            value={`${Math.round(progressPercentage)}%`}
            label="Progress"
            color="blue"
          />
          <ProgressCard
            value={daysLeft.toString()}
            label="Days Left"
            color="green"
          />
        </div>
      </div>

      {/* Partnership Section */}
      <div className="px-6 pb-8">
        {(partnershipData as any)?.partner ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setLocation('/partner-profile')}
          >
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                {(partnershipData as any).partner.fullName?.charAt(0) || (partnershipData as any).partner.username?.charAt(0) || 'P'}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">Accountability Partner</h4>
                <p className="text-sm text-gray-600">
                  {(partnershipData as any).partner.fullName || `@${(partnershipData as any).partner.username}`}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-600">Connected</span>
                </div>
              </div>
              <div className="text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center">
            <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-6 mb-4">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <h4 className="font-semibold text-gray-900 mb-2">No Accountability Partner Yet</h4>
              <p className="text-sm text-gray-600 mb-4">
                Having a partner increases your success rate by 65%
              </p>
              <button
                onClick={() => setLocation('/invite-partner')}
                className="w-full text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#f20789' }}
              >
                Invite Accountability Partner
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
        <div className="flex items-center justify-around py-3">
          <button 
            onClick={() => setLocation('/')}
            className="flex flex-col items-center space-y-1 text-gray-400 hover:text-primary"
          >
            <Home size={24} />
            <span className="text-xs">Home</span>
          </button>
          <button 
            onClick={() => setLocation('/demo')}
            className="flex flex-col items-center space-y-1 text-gray-400 hover:text-primary"
          >
            <TrendingUp size={24} />
            <span className="text-xs">Demo</span>
          </button>
          <button 
            onClick={() => setLocation('/test-invitation')}
            className="flex flex-col items-center space-y-1 text-gray-400 hover:text-primary"
          >
            <Users size={24} />
            <span className="text-xs">Test</span>
          </button>
          <button 
            onClick={() => setLocation('/profile')}
            className="flex flex-col items-center space-y-1 text-gray-400 hover:text-primary"
          >
            <User size={24} />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}
