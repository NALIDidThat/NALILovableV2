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
  Bell,
  Search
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
    <div className="min-h-screen bg-white">
      {/* Custom Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-gray-500 text-sm">Hello,</p>
            <h1 className="text-xl font-semibold text-gray-900">{userName}</h1>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="p-2">
              <Settings size={20} className="text-gray-600" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2">
              <Bell size={20} className="text-gray-600" />
            </Button>
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              {getRoleIcon(userType)}
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-2 mb-2">
            <h2 className="text-2xl text-gray-600">Let's Achieve</h2>
            <GraduationCap className="text-nali-primary" size={28} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Something Great</h2>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="relative mb-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for goals or activities"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-nali-primary/20"
            />
          </div>
        </motion.div>
      </div>

      <div className="px-6 pb-20">
        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="mb-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Focus Areas</h3>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {[
              { name: 'Learning', active: true },
              { name: 'Career Growth', active: false },
              { name: 'Wellness', active: false },
              { name: 'Social', active: false }
            ].map((category, index) => (
              <motion.button
                key={category.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05, duration: 0.3 }}
                className={`px-6 py-3 rounded-full whitespace-nowrap font-medium transition-all duration-200 ${
                  category.active
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Featured Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recommended Activities</h3>
            <Button variant="ghost" size="sm" className="text-gray-500">
              See All
            </Button>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-start space-x-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center">
                <BookOpen className="text-blue-600" size={32} />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">
                  {userType === 'teacher' ? 'Student Engagement Workshop' : 
                   userType === 'parent' ? 'Family Learning Time' :
                   userType === 'professional' ? 'Leadership Development' : 
                   'Study Skills Mastery'}
                </h4>
                <p className="text-sm text-gray-600 mb-2">
                  By NALI AI Coach
                </p>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-1">
                    <Star className="text-yellow-400 fill-current" size={14} />
                    <span className="text-sm text-gray-600">4.8</span>
                  </div>
                  <span className="flex items-center space-x-1 text-sm text-nali-secondary">
                    <Zap size={14} />
                    <span>50 XP</span>
                  </span>
                </div>
                <Button size="sm" className="bg-gray-900 text-white hover:bg-gray-800">
                  Start Now
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Your Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="mb-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Your Schedule</h3>
          <p className="text-sm text-gray-500 mb-4">Next sessions</p>

          <div className="space-y-3">
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-1">
                    {userType === 'teacher' ? 'Classroom Management' : 
                     userType === 'parent' ? 'Family Reading Time' :
                     userType === 'professional' ? 'Leadership Skills' : 
                     'Study Techniques'}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {userType === 'teacher' ? 'Chapter 4: Student Engagement' : 
                     userType === 'parent' ? 'Building Reading Habits' :
                     userType === 'professional' ? 'Team Communication' : 
                     'Chapter 3: Memory Techniques'}
                  </p>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">Today 3:00 PM</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-500">Available</span>
                    </div>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center">
                  <BookOpen className="text-white" size={20} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-1">Accountability Check-in</h4>
                  <p className="text-sm text-gray-600 mb-2">Weekly progress review with partner</p>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">Tomorrow 6:00 PM</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-500">Scheduled</span>
                    </div>
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="text-blue-600" size={20} />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 mb-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Progress This Week</h3>
            <Award className="text-yellow-400" size={24} />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold">{mockProgress.weeklyXP}</p>
              <p className="text-gray-300 text-sm">XP Earned</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{mockProgress.streak}</p>
              <p className="text-gray-300 text-sm">Day Streak</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Level {mockProgress.level} Progress</span>
              <span>{mockProgress.currentXP}/{mockProgress.nextMilestone}</span>
            </div>
            <div className="bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 rounded-full"
                style={{ width: `${(mockProgress.currentXP / mockProgress.nextMilestone) * 100}%` }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      <BottomNavigation />
    </div>
  );
}