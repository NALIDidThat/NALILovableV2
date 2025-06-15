import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, Target, Users, Brain, TrendingUp, Calendar, 
  Lightbulb, Zap, Heart, Star, Award, Timer
} from "lucide-react";

interface User {
  fullName?: string;
  age?: number;
  location?: string;
  occupation?: string;
  learningStyle?: string;
  preferredTime?: string;
  motivationFactors?: string;
  primaryGoal?: string;
  timeCommitment?: string;
  personalityType?: string;
  socialPreference?: string;
  challengeLevel?: string;
  interests?: string;
  currentStreak?: number;
}

interface PersonalizedInsightsProps {
  user: User;
  userXP: number;
  completedMilestones: number;
  totalMilestones: number;
}

export default function PersonalizedInsights({ 
  user, 
  userXP, 
  completedMilestones, 
  totalMilestones 
}: PersonalizedInsightsProps) {
  
  const parseJsonField = (field?: string): string[] => {
    if (!field) return [];
    try {
      return JSON.parse(field);
    } catch {
      return [];
    }
  };

  const interests = parseJsonField(user.interests);
  const motivationFactors = parseJsonField(user.motivationFactors);

  const getPersonalityInsight = () => {
    switch (user.personalityType) {
      case 'introverted':
        return {
          icon: <Brain className="h-5 w-5" />,
          title: "Focused Learning",
          description: "Solo activities and deep-dive sessions work best for you",
          color: "bg-purple-100 text-purple-700"
        };
      case 'extroverted':
        return {
          icon: <Users className="h-5 w-5" />,
          title: "Social Learning",
          description: "Group activities and partner collaboration energize you",
          color: "bg-orange-100 text-orange-700"
        };
      case 'analytical':
        return {
          icon: <Target className="h-5 w-5" />,
          title: "Data-Driven Growth",
          description: "Track metrics and systematic approaches fuel your progress",
          color: "bg-blue-100 text-blue-700"
        };
      case 'creative':
        return {
          icon: <Lightbulb className="h-5 w-5" />,
          title: "Creative Expression",
          description: "Innovative projects and artistic challenges inspire you",
          color: "bg-pink-100 text-pink-700"
        };
      default:
        return {
          icon: <Star className="h-5 w-5" />,
          title: "Balanced Approach",
          description: "A mix of learning styles keeps you engaged",
          color: "bg-gray-100 text-gray-700"
        };
    }
  };

  const getOptimalTimeInsight = () => {
    const timeEmojis = {
      morning: "🌅",
      afternoon: "☀️",
      evening: "🌙",
      flexible: "⏰"
    };
    
    const timeLabels = {
      morning: "Morning Focus",
      afternoon: "Afternoon Energy",
      evening: "Evening Wind-down",
      flexible: "Flexible Schedule"
    };

    return {
      emoji: timeEmojis[user.preferredTime as keyof typeof timeEmojis] || "⏰",
      label: timeLabels[user.preferredTime as keyof typeof timeLabels] || "Flexible"
    };
  };

  const getChallengeRecommendation = () => {
    const progress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;
    
    if (user.challengeLevel === 'easy') {
      return {
        title: "Gentle Progress",
        description: "Focus on consistency over intensity",
        recommendation: "Take it one step at a time"
      };
    } else if (user.challengeLevel === 'intense') {
      return {
        title: "Push Your Limits",
        description: "You thrive on challenging goals",
        recommendation: progress < 50 ? "Consider adding bonus milestones" : "You're crushing it!"
      };
    } else {
      return {
        title: "Balanced Challenge",
        description: "Steady progress with occasional pushes",
        recommendation: "Mix easy wins with stretch goals"
      };
    }
  };

  const getMotivationInsight = () => {
    if (motivationFactors.includes('achievement')) {
      return "Your drive for personal achievement keeps you focused on long-term goals";
    } else if (motivationFactors.includes('community')) {
      return "Making a positive impact on your community fuels your dedication";
    } else if (motivationFactors.includes('growth')) {
      return "Continuous skill development and learning energizes your journey";
    } else if (motivationFactors.includes('recognition')) {
      return "Recognition and rewards help validate your hard work and progress";
    } else if (motivationFactors.includes('wellness')) {
      return "Personal wellbeing and health drive your commitment to growth";
    }
    return "Your unique combination of motivations creates a powerful drive for success";
  };

  const getStreakInsight = () => {
    const streak = user.currentStreak || 0;
    if (streak === 0) {
      return { message: "Ready to start your streak", color: "text-gray-600" };
    } else if (streak < 7) {
      return { message: "Building momentum", color: "text-blue-600" };
    } else if (streak < 30) {
      return { message: "Strong habit forming", color: "text-green-600" };
    } else {
      return { message: "Incredible consistency", color: "text-purple-600" };
    }
  };

  const personalityInsight = getPersonalityInsight();
  const timeInsight = getOptimalTimeInsight();
  const challengeRec = getChallengeRecommendation();
  const streakInsight = getStreakInsight();

  return (
    <div className="space-y-4">
      {/* Personalized Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Your Personalized Insights
        </h2>
        <p className="text-sm text-gray-600">
          Based on your preferences and progress
        </p>
      </motion.div>

      {/* Personality & Learning Style */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg ${personalityInsight.color}`}>
                {personalityInsight.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-1">
                  {personalityInsight.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {personalityInsight.description}
                </p>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {user.learningStyle} learner
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {timeInsight.emoji} {timeInsight.label}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Progress & Streak */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 mb-2">
                  <Zap className="h-4 w-4 text-[#FF0099]" />
                  <span className="text-sm font-medium">Current Streak</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{user.currentStreak || 0}</p>
                <p className={`text-xs ${streakInsight.color}`}>
                  {streakInsight.message}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 mb-2">
                  <Award className="h-4 w-4 text-[#FF0099]" />
                  <span className="text-sm font-medium">Total XP</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{userXP}</p>
                <p className="text-xs text-gray-600">Points earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Challenge Recommendation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-1">
                  {challengeRec.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {challengeRec.description}
                </p>
                <div className="bg-green-50 p-2 rounded-lg">
                  <p className="text-xs text-green-700 font-medium">
                    💡 {challengeRec.recommendation}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Motivation Factor */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <Heart className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-1">
                  What Drives You
                </h3>
                <p className="text-sm text-gray-600">
                  {getMotivationInsight()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Time Commitment Insight */}
      {user.timeCommitment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                    <Timer className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Daily Commitment</h3>
                    <p className="text-sm text-gray-600">
                      {user.timeCommitment === '15min' && '15 minutes daily'}
                      {user.timeCommitment === '30min' && '30 minutes daily'}
                      {user.timeCommitment === '1hour' && '1 hour daily'}
                      {user.timeCommitment === 'flexible' && 'Flexible schedule'}
                    </p>
                  </div>
                </div>
                <Badge className="bg-[#FF0099]">
                  {user.timeCommitment === 'flexible' ? 'Adaptive' : 'Consistent'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}