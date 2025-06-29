import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Target, 
  Users, 
  Star, 
  Calendar, 
  Trophy,
  ArrowRight,
  CheckCircle,
  Clock,
  MapPin,
  Zap,
  BookOpen,
  Route,
  Play,
  Pause,
  MoreHorizontal
} from "lucide-react";
import { useLocation } from "wouter";
import { playSound } from "@/lib/sounds";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useActivityLifecycle } from "@/components/ActivityLifecycleManager";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: number;
  title: string;
  description: string;
  type: 'activity' | 'task' | 'journey' | 'challenge';
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
  xpReward: number;
  category: string;
  isCompleted?: boolean;
  progress?: number;
  dueDate?: string;
}

export default function ActivityAssignment() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("all");

  // Fetch activities from API
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['/api/activities'],
  });

  // Mock data for demonstration - replace with real data
  const feedItems: Activity[] = [
    {
      id: 1,
      title: "Morning Meditation Practice",
      description: "Start your day with 10 minutes of mindful meditation to improve focus and reduce stress.",
      type: 'activity',
      difficulty: 'easy',
      duration: 10,
      xpReward: 50,
      category: "Wellness",
      progress: 0
    },
    {
      id: 2,
      title: "Complete Daily Reading Goal",
      description: "Read 20 pages of your current book to build consistent learning habits.",
      type: 'task',
      difficulty: 'medium',
      duration: 30,
      xpReward: 75,
      category: "Learning",
      dueDate: "Today"
    },
    {
      id: 3,
      title: "30-Day Fitness Transformation",
      description: "A comprehensive journey to build strength, endurance, and healthy exercise habits.",
      type: 'journey',
      difficulty: 'hard',
      duration: 45,
      xpReward: 500,
      category: "Fitness",
      progress: 23
    },
    {
      id: 4,
      title: "Weekend Productivity Challenge",
      description: "Complete 5 personal projects this weekend and share your progress with the community.",
      type: 'challenge',
      difficulty: 'medium',
      duration: 120,
      xpReward: 200,
      category: "Productivity",
      dueDate: "Sunday"
    },
    {
      id: 5,
      title: "Learn a New Language",
      description: "Practice Spanish for 15 minutes daily using interactive exercises and conversation practice.",
      type: 'journey',
      difficulty: 'medium',
      duration: 15,
      xpReward: 300,
      category: "Learning",
      progress: 45
    },
    {
      id: 6,
      title: "Gratitude Journal Entry",
      description: "Write down 3 things you're grateful for today to cultivate positive mindset.",
      type: 'task',
      difficulty: 'easy',
      duration: 5,
      xpReward: 25,
      category: "Wellness"
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'activity': return <Target className="w-4 h-4" />;
      case 'task': return <CheckCircle className="w-4 h-4" />;
      case 'journey': return <Route className="w-4 h-4" />;
      case 'challenge': return <Trophy className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'activity': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'task': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'journey': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'challenge': return 'bg-nali-primary/10 text-nali-primary border-nali-primary/20';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredItems = activeTab === "all" 
    ? feedItems 
    : feedItems.filter(item => item.type === activeTab);

  const handleStartJourney = () => {
    playSound.onboardingProgress();
    triggerHapticFeedback('selection');
    setLocation('/journey-setup');
  };

  const handleStartWithPartner = () => {
    playSound.click();
    triggerHapticFeedback('selection');
    setLocation('/partner-selection');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Activity Feed</h1>
          <p className="text-sm text-gray-600 mt-1">
            Discover activities, tasks, and challenges to grow with
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="max-w-md mx-auto px-4 py-4 space-y-3">
        <Button
          onClick={handleStartJourney}
          className="w-full bg-gradient-to-r from-nali-primary to-blue-500 hover:from-nali-primary/90 hover:to-blue-500/90 text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-300 hover:shadow-lg active:scale-[0.98]"
        >
          <Route className="w-5 h-5 mr-2" />
          Start Journey
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
        
        <Button
          onClick={handleStartWithPartner}
          variant="outline"
          className="w-full border-2 border-nali-primary text-nali-primary hover:bg-nali-primary hover:text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-300 hover:shadow-lg active:scale-[0.98]"
        >
          <Users className="w-5 h-5 mr-2" />
          Start With Partner
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="max-w-md mx-auto px-4 pb-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-white border border-gray-200 rounded-xl p-1">
            <TabsTrigger value="all" className="text-xs data-[state=active]:bg-nali-primary data-[state=active]:text-white">
              All
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs data-[state=active]:bg-nali-primary data-[state=active]:text-white">
              Activities
            </TabsTrigger>
            <TabsTrigger value="task" className="text-xs data-[state=active]:bg-nali-primary data-[state=active]:text-white">
              Tasks
            </TabsTrigger>
            <TabsTrigger value="journey" className="text-xs data-[state=active]:bg-nali-primary data-[state=active]:text-white">
              Journeys
            </TabsTrigger>
            <TabsTrigger value="challenge" className="text-xs data-[state=active]:bg-nali-primary data-[state=active]:text-white">
              Challenges
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Feed Content */}
      <div className="max-w-md mx-auto px-4 space-y-4">
        {isLoading ? (
          // Loading skeleton
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-white hover:shadow-md transition-shadow duration-200 border border-gray-200">
                  <CardContent className="p-4 bg-white">
                    {/* Header with type and difficulty */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Badge className={`${getTypeColor(item.type)} text-xs font-medium`}>
                          {getTypeIcon(item.type)}
                          <span className="ml-1 capitalize">{item.type}</span>
                        </Badge>
                        <Badge className={`${getDifficultyColor(item.difficulty)} text-xs`}>
                          {item.difficulty}
                        </Badge>
                      </div>
                      {item.dueDate && (
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          {item.dueDate}
                        </div>
                      )}
                    </div>

                    {/* Title and Description */}
                    <h3 className="font-semibold text-gray-900 mb-2 leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Progress bar for journeys */}
                    {item.type === 'journey' && typeof item.progress === 'number' && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{item.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-nali-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Footer with stats */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {item.duration}min
                        </div>
                        <div className="flex items-center">
                          <Zap className="w-3 h-3 mr-1 text-yellow-500" />
                          {item.xpReward} XP
                        </div>
                        <div className="flex items-center">
                          <BookOpen className="w-3 h-3 mr-1" />
                          {item.category}
                        </div>
                      </div>
                      
                      <Button
                        size="sm"
                        className="bg-nali-primary hover:bg-nali-primary/90 text-white text-xs px-3 py-1 rounded-lg"
                        onClick={() => {
                          playSound.click();
                          triggerHapticFeedback('light');
                        }}
                      >
                        Start
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {filteredItems.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {activeTab === "all" ? "" : activeTab} items yet
            </h3>
            <p className="text-gray-500 text-sm">
              Check back later for new content or create your own journey!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}