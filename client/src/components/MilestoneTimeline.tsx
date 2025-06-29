import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, Play, Lock } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useToast } from "@/hooks/use-toast";

interface Milestone {
  id: number;
  title: string;
  description: string;
  dayOffset: number;
  order: number;
}

interface MilestoneCompletion {
  id: number;
  milestoneId: number;
  completedAt: string;
}

interface MilestoneTimelineProps {
  milestones: Milestone[];
  completions: MilestoneCompletion[];
  userChallengeId: number;
  startDate: Date;
}

export default function MilestoneTimeline({ 
  milestones, 
  completions, 
  userChallengeId, 
  startDate 
}: MilestoneTimelineProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: number) => {
      const res = await apiRequest("POST", "/api/milestones/complete", {
        userChallengeId,
        milestoneId,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/user-challenges/user`] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      triggerHapticFeedback('impact');
      
      const xpEarned = data?.xpAwarded || 50;
      const milestoneTitle = data?.milestoneTitle || "Milestone";
      
      // Create engaging congratulations based on XP earned
      const congratsMessages = [
        { threshold: 150, message: `🔥 Outstanding achievement! "${milestoneTitle}" conquered! You earned ${xpEarned} XP - that's a major milestone! Your accountability partner will be impressed!`, emoji: "🔥" },
        { threshold: 100, message: `🎯 Excellent work! "${milestoneTitle}" completed! You earned ${xpEarned} XP and proved your dedication. Your partner has been notified!`, emoji: "🎯" },
        { threshold: 50, message: `⭐ Great progress! "${milestoneTitle}" achieved! You earned ${xpEarned} XP and stayed on track. Your accountability partner will celebrate with you!`, emoji: "⭐" },
        { threshold: 0, message: `🎉 Milestone completed! "${milestoneTitle}" finished! You earned ${xpEarned} XP and made real progress. Keep the momentum going!`, emoji: "🎉" }
      ];
      
      const congratsMessage = congratsMessages.find(msg => xpEarned >= msg.threshold) || congratsMessages[congratsMessages.length - 1];
      
      toast({
        title: `${congratsMessage.emoji} Milestone Achieved!`,
        description: congratsMessage.message,
        duration: 5000,
      });
    },
    onError: (error) => {
      console.error('Complete milestone error:', error);
      toast({
        title: "Error",
        description: "Failed to complete milestone. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getMilestoneStatus = (milestone: Milestone) => {
    const isCompleted = completions.some(c => c.milestoneId === milestone.id);
    if (isCompleted) return 'completed';

    const milestoneDate = new Date(startDate.getTime() + milestone.dayOffset * 24 * 60 * 60 * 1000);
    const today = new Date();
    
    if (milestoneDate <= today) {
      return 'current';
    }
    
    return 'locked';
  };

  const getMilestoneDueDate = (milestone: Milestone) => {
    const milestoneDate = new Date(startDate.getTime() + milestone.dayOffset * 24 * 60 * 60 * 1000);
    const today = new Date();
    const diffDays = Math.ceil((milestoneDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
    
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays > 1) return `Due in ${diffDays} days`;
    if (diffDays === -1) return 'Due yesterday';
    return `Due ${Math.abs(diffDays)} days ago`;
  };

  const getCompletionDate = (milestoneId: number) => {
    const completion = completions.find(c => c.milestoneId === milestoneId);
    if (!completion) return null;
    
    const date = new Date(completion.completedAt);
    const today = new Date();
    const diffDays = Math.ceil((today.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));
    
    if (diffDays === 0) return 'Completed today';
    if (diffDays === 1) return 'Completed yesterday';
    return `Completed ${diffDays} days ago`;
  };

  const sortedMilestones = [...milestones].sort((a, b) => a.order - b.order);

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 milestone-line"></div>
      
      {sortedMilestones.map((milestone, index) => {
        const status = getMilestoneStatus(milestone);
        const completionDate = getCompletionDate(milestone.id);
        
        return (
          <motion.div
            key={milestone.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative flex items-start space-x-4 pb-8"
          >
            {/* Milestone icon */}
            <div className={`w-12 h-12 rounded-full flex items-center justify-center z-10 border-4 border-white shadow-lg transition-all duration-300 ${
              status === 'completed' 
                ? 'bg-secondary' 
                : status === 'current' 
                ? 'bg-primary animate-pulse-gentle' 
                : 'bg-gray-300'
            }`}>
              {status === 'completed' && <Check className="text-white" size={20} />}
              {status === 'current' && <Play className="text-white" size={20} />}
              {status === 'locked' && <Lock className="text-white" size={20} />}
            </div>
            
            {/* Milestone content */}
            <div className="flex-1 pt-2">
              <div className={`rounded-xl p-4 transition-all duration-300 ${
                status === 'completed' 
                  ? 'bg-green-50 border border-green-200' 
                  : status === 'current' 
                  ? 'bg-blue-50 border-2 border-primary' 
                  : 'bg-gray-50 border border-gray-200 opacity-60'
              }`}>
                <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{milestone.description}</p>
                
                <div className="flex items-center justify-between mt-3">
                  {status === 'completed' && (
                    <span className="text-xs text-green-600 flex items-center">
                      <Check size={12} className="mr-1" />
                      {completionDate}
                    </span>
                  )}
                  {status === 'current' && (
                    <>
                      <span className="text-xs text-primary font-medium">
                        {getMilestoneDueDate(milestone)}
                      </span>
                      <Button 
                        size="sm"
                        onClick={() => completeMilestoneMutation.mutate(milestone.id)}
                        disabled={completeMilestoneMutation.isPending}
                        className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 hover:bg-primary/90"
                      >
                        {completeMilestoneMutation.isPending ? 'Completing...' : 'Complete'}
                      </Button>
                    </>
                  )}
                  {status === 'locked' && (
                    <span className="text-xs text-gray-500">
                      Unlocks after previous milestone
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
