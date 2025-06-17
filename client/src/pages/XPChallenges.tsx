import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Target, 
  Clock, 
  Users, 
  Star, 
  Trophy, 
  CheckCircle, 
  ArrowRight,
  Filter,
  Calendar,
  BookOpen,
  Briefcase,
  GraduationCap,
  Heart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/PageHeader';
import BottomNavigation from '@/components/BottomNavigation';

interface Challenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'learning' | 'social' | 'wellness' | 'career';
  estimatedTime: string;
  participants: number;
  deadline?: string;
  isCompleted?: boolean;
  isActive?: boolean;
  roleSpecific?: string[];
}

export default function XPChallenges() {
  const [userType, setUserType] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const type = localStorage.getItem('nali_user_type') || 'professional';
    setUserType(type);
  }, []);

  const getChallenges = (): Challenge[] => {
    return [
      {
        id: '1',
        title: 'Daily Learning Sprint',
        description: 'Complete a 25-minute focused learning session with accountability partner',
        xpReward: 30,
        difficulty: 'easy',
        category: 'learning',
        estimatedTime: '25 min',
        participants: 12,
        isActive: true,
        roleSpecific: ['student', 'professional']
      },
      {
        id: '2',
        title: 'Mentor a Peer',
        description: 'Share knowledge with someone in your local community node',
        xpReward: 50,
        difficulty: 'medium',
        category: 'social',
        estimatedTime: '45 min',
        participants: 8,
        roleSpecific: ['teacher', 'professional']
      },
      {
        id: '3',
        title: 'Family Goal Setting',
        description: 'Plan and set 3 achievable goals with your family this week',
        xpReward: 40,
        difficulty: 'easy',
        category: 'wellness',
        estimatedTime: '30 min',
        participants: 15,
        deadline: '3 days',
        roleSpecific: ['parent']
      },
      {
        id: '4',
        title: 'Student Engagement Boost',
        description: 'Create an interactive challenge for your students to earn collective XP',
        xpReward: 60,
        difficulty: 'medium',
        category: 'career',
        estimatedTime: '1 hour',
        participants: 6,
        roleSpecific: ['teacher']
      },
      {
        id: '5',
        title: 'Weekly Reflection',
        description: 'Document your learning progress and insights from this week',
        xpReward: 25,
        difficulty: 'easy',
        category: 'wellness',
        estimatedTime: '15 min',
        participants: 23,
        isCompleted: true
      },
      {
        id: '6',
        title: 'Network Locally',
        description: 'Connect with 2 professionals in your area through community events',
        xpReward: 45,
        difficulty: 'medium',
        category: 'career',
        estimatedTime: '2 hours',
        participants: 9,
        deadline: '1 week',
        roleSpecific: ['professional']
      }
    ];
  };

  const challenges = getChallenges().filter(challenge => {
    if (selectedCategory !== 'all' && challenge.category !== selectedCategory) return false;
    if (challenge.roleSpecific && !challenge.roleSpecific.includes(userType)) return false;
    return true;
  });

  const categories = [
    { id: 'all', name: 'All', icon: Target },
    { id: 'learning', name: 'Learning', icon: BookOpen },
    { id: 'social', name: 'Social', icon: Users },
    { id: 'wellness', name: 'Wellness', icon: Heart },
    { id: 'career', name: 'Career', icon: Briefcase }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'learning': return <BookOpen size={16} className="text-blue-600" />;
      case 'social': return <Users size={16} className="text-purple-600" />;
      case 'wellness': return <Heart size={16} className="text-pink-600" />;
      case 'career': return <Briefcase size={16} className="text-green-600" />;
      default: return <Target size={16} className="text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader 
        title="XP Challenges"
        rightAction={
          <Button variant="ghost" size="sm">
            <Filter size={20} className="text-gray-600" />
          </Button>
        }
      />

      <div className="px-6 pb-20">
        {/* Categories Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.id;
              
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 ${
                    isSelected 
                      ? 'bg-nali-primary text-white shadow-lg' 
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm font-medium">{category.name}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Active Challenge */}
        {challenges.find(c => c.isActive) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="bg-blue-600 rounded-xl p-6 mb-6 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 mb-3">
              <Zap size={20} className="text-white" />
              <h2 className="text-lg font-bold text-white">Active Challenge</h2>
            </div>
            
            {(() => {
              const activeChallenge = challenges.find(c => c.isActive);
              return activeChallenge ? (
                <div>
                  <h3 className="font-semibold mb-2 text-white">{activeChallenge.title}</h3>
                  <p className="text-blue-100 text-sm mb-4">{activeChallenge.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-white">
                      <span className="flex items-center space-x-1">
                        <Star size={14} className="text-yellow-300" />
                        <span>{activeChallenge.xpReward} XP</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock size={14} />
                        <span>{activeChallenge.estimatedTime}</span>
                      </span>
                    </div>
                    <Button variant="secondary" size="sm" className="bg-white text-blue-600 hover:bg-blue-50">
                      Continue
                    </Button>
                  </div>
                </div>
              ) : null;
            })()}
          </motion.div>
        )}

        {/* Challenge List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Available Challenges</h2>
            <span className="text-sm text-gray-600">{challenges.length} challenges</span>
          </div>

          {challenges.map((challenge, index) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.05, duration: 0.3 }}
              className={`bg-white rounded-xl p-4 border shadow-sm ${
                challenge.isCompleted ? 'opacity-60' : ''
              } ${challenge.isActive ? 'border-nali-primary' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {getCategoryIcon(challenge.category)}
                    <h3 className="font-semibold text-gray-900">{challenge.title}</h3>
                    {challenge.isCompleted && (
                      <CheckCircle size={16} className="text-green-600" />
                    )}
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-3">{challenge.description}</p>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center space-x-1 text-nali-secondary">
                      <Star size={14} />
                      <span>{challenge.xpReward} XP</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Clock size={14} />
                      <span>{challenge.estimatedTime}</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Users size={14} />
                      <span>{challenge.participants} joined</span>
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-3 mt-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(challenge.difficulty)}`}>
                      {challenge.difficulty}
                    </span>
                    {challenge.deadline && (
                      <span className="flex items-center space-x-1 text-xs text-orange-600">
                        <Calendar size={12} />
                        <span>Due in {challenge.deadline}</span>
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="ml-4">
                  {challenge.isCompleted ? (
                    <Button variant="ghost" size="sm" disabled>
                      Completed
                    </Button>
                  ) : challenge.isActive ? (
                    <Button size="sm" variant="outline">
                      Continue
                    </Button>
                  ) : (
                    <Button size="sm">
                      Start
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="mt-8"
        >
          <Button className="w-full h-12 bg-nali-primary text-white hover:bg-nali-primary/90">
            <Trophy size={20} className="mr-2" />
            Create Custom Challenge
          </Button>
        </motion.div>
      </div>

      <BottomNavigation />
    </div>
  );
}