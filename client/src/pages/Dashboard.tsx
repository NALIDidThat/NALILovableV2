import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  Target, 
  Zap, 
  MapPin, 
  Users, 
  BookOpen, 
  Briefcase, 
  GraduationCap,
  TrendingUp,
  Star,
  Clock,
  Award,
  MessageCircle,
  ArrowRight,
  Settings,
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/PageHeader';
import BottomNavigation from '@/components/BottomNavigation';

interface AIsuggestion {
  id: string;
  title: string;
  description: string;
  type: 'goal' | 'activity' | 'challenge' | 'tip';
  xpReward: number;
  urgent?: boolean;
}

interface UserProgress {
  currentXP: number;
  weeklyXP: number;
  streak: number;
  nextMilestone: number;
  level: number;
}

export default function Dashboard() {
  const [userType, setUserType] = useState<string>('');
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    const type = localStorage.getItem('nali_user_type') || 'professional';
    const name = localStorage.getItem('nali_user_name') || 'there';
    setUserType(type);
    setUserName(name);
  }, []);

  // Fetch user insights and progress
  const { data: insights } = useQuery({
    queryKey: ['/api/insights'],
    enabled: !!userType
  });

  const { data: progress } = useQuery({
    queryKey: ['/api/user/progress'],
    enabled: !!userType
  });

  // Mock data for demonstration - replace with real API calls
  const mockProgress: UserProgress = {
    currentXP: 245,
    weeklyXP: 75,
    streak: 5,
    nextMilestone: 300,
    level: 3
  };

  const getRoleIcon = (type: string) => {
    switch (type) {
      case 'teacher': return <BookOpen size={20} className="text-purple-600" />;
      case 'parent': return <Users size={20} className="text-orange-600" />;
      case 'professional': return <Briefcase size={20} className="text-green-600" />;
      case 'student': return <GraduationCap size={20} className="text-blue-600" />;
      default: return <Target size={20} className="text-gray-600" />;
    }
  };

  const getRoleSpecificSuggestions = (type: string): AIsuggestion[] => {
    const baseTime = new Date().getHours();
    const isEvening = baseTime >= 18;
    const isMorning = baseTime >= 6 && baseTime < 12;

    switch (type) {
      case 'teacher':
        return [
          {
            id: '1',
            title: 'Review Student Progress',
            description: 'Check in on your top 3 students and send encouragement messages',
            type: 'activity',
            xpReward: 25,
            urgent: false
          },
          {
            id: '2',
            title: 'Plan Tomorrow\'s Engagement',
            description: 'Set up one interactive challenge for your morning class',
            type: 'goal',
            xpReward: 30,
            urgent: isMorning
          }
        ];
      
      case 'parent':
        return [
          {
            id: '1',
            title: 'Family Reading Time',
            description: 'Spend 15 minutes reading together - earn family XP!',
            type: 'activity',
            xpReward: 20,
            urgent: isEvening
          },
          {
            id: '2',
            title: 'Celebrate This Week',
            description: 'Your child completed 3 activities - time for a milestone celebration',
            type: 'challenge',
            xpReward: 40,
            urgent: true
          }
        ];
      
      case 'professional':
        return [
          {
            id: '1',
            title: 'Network Locally',
            description: 'Connect with 2 professionals in your area through the community node',
            type: 'activity',
            xpReward: 35,
            urgent: false
          },
          {
            id: '2',
            title: 'Skill Development',
            description: 'Complete one online course module to advance your career goals',
            type: 'goal',
            xpReward: 50,
            urgent: false
          }
        ];
      
      case 'student':
        return [
          {
            id: '1',
            title: 'Study Sprint',
            description: 'Complete 25-minute focused study session with accountability partner',
            type: 'challenge',
            xpReward: 30,
            urgent: false
          },
          {
            id: '2',
            title: 'Knowledge Share',
            description: 'Teach something you learned today to a peer - double XP weekend!',
            type: 'activity',
            xpReward: 45,
            urgent: true
          }
        ];
      
      default:
        return [];
    }
  };

  const suggestions = getRoleSpecificSuggestions(userType);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getContextualMessage = (type: string) => {
    const messages = {
      teacher: "Your students gained 125 XP this week - they're thriving! 🌟",
      parent: "Family progress is strong - you've built a 5-day learning streak together!",
      professional: "You're 55 XP away from unlocking premium networking events in your area",
      student: "Consistency pays off - you've climbed to Level 3 this month!"
    };
    return messages[type as keyof typeof messages] || "Welcome back to NALI!";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader 
        title="Dashboard"
        showNotifications={true}
        notificationCount={2}
        rightAction={
          <Button variant="ghost" size="sm">
            <Settings size={20} className="text-gray-600" />
          </Button>
        }
      />

      <div className="px-6 pb-20">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-xl p-6 mb-6 shadow-sm border"
        >
          <div className="flex items-center space-x-3 mb-4">
            {getRoleIcon(userType)}
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {getGreeting()}, {userName}!
              </h1>
              <p className="text-sm text-gray-600 capitalize">{userType}</p>
            </div>
          </div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="text-gray-700 mb-4"
          >
            {getContextualMessage(userType)}
          </motion.p>

          {/* XP Progress Bar */}
          <div className="bg-gray-100 rounded-full h-3 mb-2">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(mockProgress.currentXP / mockProgress.nextMilestone) * 100}%` }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="bg-gradient-to-r from-nali-primary to-nali-secondary h-3 rounded-full"
            />
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>{mockProgress.currentXP} XP</span>
            <span>Level {mockProgress.level} • {mockProgress.nextMilestone - mockProgress.currentXP} to next</span>
          </div>
        </motion.div>

        {/* AI Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex items-center space-x-2 mb-4">
            <Zap className="text-nali-primary" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">NALI AI Suggests</h2>
          </div>

          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <motion.div
                key={suggestion.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.3 }}
                className={`bg-white rounded-xl p-4 border shadow-sm ${
                  suggestion.urgent ? 'border-nali-primary bg-nali-primary/5' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{suggestion.title}</h3>
                      {suggestion.urgent && (
                        <span className="bg-nali-primary text-white text-xs px-2 py-1 rounded-full">
                          High Priority
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{suggestion.description}</p>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="flex items-center space-x-1 text-nali-secondary">
                        <Star size={14} />
                        <span>{suggestion.xpReward} XP</span>
                      </span>
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Clock size={14} />
                        <span>~10 min</span>
                      </span>
                    </div>
                  </div>
                  <Button size="sm" className="ml-4">
                    <ArrowRight size={16} />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          <div className="bg-white rounded-xl p-4 border shadow-sm">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="text-green-600" size={18} />
              <span className="text-sm font-medium text-gray-700">This Week</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{mockProgress.weeklyXP}</p>
            <p className="text-sm text-gray-600">XP earned</p>
          </div>

          <div className="bg-white rounded-xl p-4 border shadow-sm">
            <div className="flex items-center space-x-2 mb-2">
              <Award className="text-orange-600" size={18} />
              <span className="text-sm font-medium text-gray-700">Streak</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{mockProgress.streak}</p>
            <p className="text-sm text-gray-600">days active</p>
          </div>
        </motion.div>

        {/* Local Node Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="bg-white rounded-xl p-6 mb-6 border shadow-sm"
        >
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="text-nali-tertiary" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Local Node Activity</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Users size={16} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Community Center Library</p>
                <p className="text-sm text-gray-600">3 new members joined this week</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <MessageCircle size={16} className="text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Weekly Study Group</p>
                <p className="text-sm text-gray-600">Next session: Tomorrow 6 PM</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* NALI AI Assistant */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="bg-white rounded-xl p-6 mb-6 border shadow-sm"
        >
          <div className="flex items-center space-x-2 mb-4">
            <Zap className="text-nali-primary" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Ask NALI AI</h2>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-700 italic">
              "Based on your {userType} profile and recent activity, I recommend focusing on consistency over intensity. Your 5-day streak shows great momentum!"
            </p>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="flex-1">
              Daily Tips
            </Button>
            <Button variant="outline" size="sm" className="flex-1">
              Goal Planning
            </Button>
            <Button size="sm" className="bg-nali-primary text-white">
              Chat with AI
            </Button>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2">
            <Target size={24} className="text-nali-primary" />
            <span className="text-sm font-medium">Set New Goal</span>
          </Button>

          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2">
            <Users size={24} className="text-nali-secondary" />
            <span className="text-sm font-medium">Find Partner</span>
          </Button>
        </motion.div>
      </div>

      <BottomNavigation />
    </div>
  );
}