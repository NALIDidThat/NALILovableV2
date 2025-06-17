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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="sm" className="p-2">
            <Settings size={24} className="text-gray-800" />
          </Button>
          <div className="w-12 h-12 rounded-full overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=48&h=48&fit=crop&crop=face" 
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative mb-6"
        >
          <div className="relative">
            <input
              type="text"
              placeholder="Search a course..."
              className="w-full pl-4 pr-12 py-4 bg-gray-50 rounded-2xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-600"
            />
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          </div>
        </motion.div>
      </div>

      <div className="px-6 pb-20">
        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Categories</h3>
            <Button variant="ghost" size="sm" className="text-blue-500 font-medium">
              See all
            </Button>
          </div>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {[
              { name: 'Learning', active: true },
              { name: 'Career', active: false },
              { name: 'Wellness', active: false },
              { name: 'Social', active: false }
            ].map((category, index) => (
              <motion.button
                key={category.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.05, duration: 0.3 }}
                className={`px-6 py-3 rounded-full whitespace-nowrap font-medium transition-all duration-200 ${
                  category.active
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {category.name}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Trending Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Trending Activities</h3>
            <Button variant="ghost" size="sm" className="text-blue-500 font-medium">
              See all
            </Button>
          </div>

          <div className="flex space-x-4 overflow-x-auto pb-2">
            {[
              { icon: '📚', color: 'bg-orange-100', name: 'Study Focus' },
              { icon: '💼', color: 'bg-red-100', name: 'Career Skills' },
              { icon: '🎯', color: 'bg-blue-100', name: 'Goal Setting' },
              { icon: '💡', color: 'bg-yellow-100', name: 'Innovation' },
              { icon: '🤝', color: 'bg-green-100', name: 'Teamwork' }
            ].map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.3 }}
                className={`flex-shrink-0 w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center cursor-pointer hover:scale-105 transition-transform duration-200`}
              >
                <span className="text-2xl">{item.icon}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Featured Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Featured Activities</h3>
            <Button variant="ghost" size="sm" className="text-blue-500 font-medium">
              See all
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              {
                title: userType === 'teacher' ? 'Student Engagement' : 
                       userType === 'parent' ? 'Family Time' :
                       userType === 'professional' ? 'Leadership Skills' : 
                       'Study Mastery',
                subtitle: userType === 'teacher' ? 'Classroom' : 
                          userType === 'parent' ? 'Parenting' :
                          userType === 'professional' ? 'Management' : 
                          'Learning',
                price: '$49.50',
                icon: '📚',
                color: 'bg-orange-100'
              },
              {
                title: 'Goal Achievement',
                subtitle: 'In 30 Days',
                price: '$59.50', 
                icon: '🎯',
                color: 'bg-blue-100'
              }
            ].map((course, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
              >
                <div className={`w-12 h-12 ${course.color} rounded-xl flex items-center justify-center mb-3`}>
                  <span className="text-xl">{course.icon}</span>
                </div>
                <h4 className="font-bold text-gray-900 mb-1 text-sm">{course.title}</h4>
                <p className="text-gray-500 text-xs mb-4">{course.subtitle}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">{course.price}</span>
                  <Button variant="ghost" size="sm" className="p-1">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Current Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="mb-8"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">Your Progress</h3>
          
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-bold text-gray-900">Level {mockProgress.level}</h4>
                <p className="text-gray-500 text-sm">Keep going to reach Level {mockProgress.level + 1}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-600">{mockProgress.currentXP} XP</p>
                <p className="text-gray-500 text-sm">{mockProgress.nextMilestone - mockProgress.currentXP} XP to next level</p>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(mockProgress.currentXP / mockProgress.nextMilestone) * 100}%` }}
              />
            </div>
            
            <div className="flex justify-between text-sm text-gray-500">
              <span>{mockProgress.streak} day streak</span>
              <span>{mockProgress.weeklyXP} XP this week</span>
            </div>
          </div>
        </motion.div>
      </div>

      <BottomNavigation />
    </div>
  );
}