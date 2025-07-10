import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Target, 
  Map, 
  Star, 
  Users, 
  Plus, 
  Share2, 
  Clock, 
  Trophy,
  MessageCircle,
  Zap,
  BookOpen,
  Heart,
  Brain,
  Briefcase,
  Palette,
  Dumbbell,
  ArrowLeft
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useTelegram } from '@/lib/telegram';

interface ActivityType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  features: string[];
  examples: string[];
}

const activityTypes: ActivityType[] = [
  {
    id: 'journey',
    name: 'Journey',
    description: 'Multi-step personal growth adventures with structured milestones',
    icon: <Map className="w-6 h-6" />,
    color: 'from-blue-500 to-blue-600',
    features: ['Structured progression', 'Multiple milestones', 'Long-term commitment', 'Comprehensive tracking'],
    examples: ['30-Day Meditation Journey', 'Career Development Path', 'Fitness Transformation']
  },
  {
    id: 'challenge',
    name: 'Challenge',
    description: 'Time-bound goals with competitive elements and social accountability',
    icon: <Trophy className="w-6 h-6" />,
    color: 'from-orange-500 to-red-500',
    features: ['Time-bound goals', 'Competitive elements', 'Social sharing', 'Achievement badges'],
    examples: ['7-Day Productivity Sprint', '21-Day Habit Builder', 'Monthly Reading Challenge']
  },
  {
    id: 'experience',
    name: 'Experience',
    description: 'Immersive learning activities focused on skill development',
    icon: <Star className="w-6 h-6" />,
    color: 'from-purple-500 to-pink-500',
    features: ['Skill-focused', 'Interactive learning', 'Practical application', 'Knowledge building'],
    examples: ['Public Speaking Workshop', 'Creative Writing Session', 'Leadership Masterclass']
  },
  {
    id: 'task',
    name: 'Task',
    description: 'Quick, actionable items for immediate personal development wins',
    icon: <Target className="w-6 h-6" />,
    color: 'from-green-500 to-emerald-500',
    features: ['Quick completion', 'Immediate impact', 'Simple tracking', 'Flexible timing'],
    examples: ['Morning Routine Setup', 'Workspace Organization', 'Goal Setting Session']
  }
];

const focusAreas = [
  { id: 'productivity', name: 'Productivity', icon: <Briefcase className="w-4 h-4" />, color: 'bg-blue-100 text-blue-700' },
  { id: 'mindfulness', name: 'Mindfulness', icon: <Heart className="w-4 h-4" />, color: 'bg-green-100 text-green-700' },
  { id: 'learning', name: 'Learning', icon: <BookOpen className="w-4 h-4" />, color: 'bg-purple-100 text-purple-700' },
  { id: 'creativity', name: 'Creativity', icon: <Palette className="w-4 h-4" />, color: 'bg-pink-100 text-pink-700' },
  { id: 'health', name: 'Health & Fitness', icon: <Dumbbell className="w-4 h-4" />, color: 'bg-red-100 text-red-700' },
  { id: 'communication', name: 'Communication', icon: <MessageCircle className="w-4 h-4" />, color: 'bg-orange-100 text-orange-700' }
];

export default function ActivityHub() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { shareToTelegram } = useTelegram();
  const [selectedType, setSelectedType] = useState<ActivityType | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    focusArea: '',
    difficulty: 'beginner',
    estimatedDuration: 7,
    milestones: ['', '', '']
  });

  const handleCreateActivity = async () => {
    if (!selectedType || !formData.title || !formData.description) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields to create your activity.",
        variant: "destructive"
      });
      return;
    }

    try {
      const userId = localStorage.getItem('currentUserId') || localStorage.getItem('nali_user_id');
      if (!userId) {
        toast({
          title: "Authentication Required",
          description: "Please log in to create activities.",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('/api/activity-hub/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          activityType: selectedType.id,
          focusArea: formData.focusArea,
          difficulty: formData.difficulty,
          estimatedDuration: formData.estimatedDuration,
          milestones: formData.milestones.filter(m => m.trim() !== ''),
          userId
        })
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: "Activity Created!",
          description: `"${result.activity.title}" is ready to start.`
        });
        
        setCreateDialogOpen(false);
        setFormData({
          title: '',
          description: '',
          focusArea: '',
          difficulty: 'beginner',
          estimatedDuration: 7,
          milestones: ['', '', '']
        });
        setSelectedType(null);
        
        // Navigate to milestone tracker to start the activity
        setLocation('/milestone-tracker');
      } else {
        throw new Error(result.error || 'Failed to create activity');
      }
    } catch (error) {
      console.error('Create activity error:', error);
      toast({
        title: "Creation Failed",
        description: "Unable to create activity. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleShareActivity = async (activityId: number, shareText: string) => {
    try {
      const userId = localStorage.getItem('currentUserId') || localStorage.getItem('nali_user_id');
      if (!userId) {
        toast({
          title: "Authentication Required",
          description: "Please log in to share activities.",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('/api/activity-hub/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          activityId,
          userId,
          shareText,
          platform: 'telegram'
        })
      });

      const result = await response.json();

      if (result.success) {
        // Share to Telegram if available
        if (shareToTelegram) {
          shareToTelegram(result.shareContent.url, result.shareContent.text);
        }
        
        toast({
          title: "Activity Shared!",
          description: "Your activity has been shared with friends."
        });
        
        setShareDialogOpen(false);
      } else {
        throw new Error(result.error || 'Failed to share activity');
      }
    } catch (error) {
      console.error('Share activity error:', error);
      toast({
        title: "Sharing Failed",
        description: "Unable to share activity. Please try again.",
        variant: "destructive"
      });
    }
  };

  const navigateToExplore = () => {
    setLocation('/explore');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Activity Hub</h1>
              <p className="text-gray-600">Create personalized growth experiences and share them with friends</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="text-sm">
              <Zap className="w-3 h-3 mr-1" />
              Quick Create
            </Badge>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 gap-4 mb-8"
        >
          <Button
            onClick={navigateToExplore}
            variant="outline"
            className="p-4 h-auto flex flex-col items-center space-y-2 bg-white/70 hover:bg-white hover:shadow-md transition-all"
          >
            <BookOpen className="w-6 h-6 text-blue-600" />
            <span className="font-medium">Browse Activities</span>
            <span className="text-xs text-gray-500">Discover pre-made journeys</span>
          </Button>
          <Button
            onClick={() => setLocation('/create-experience')}
            className="p-4 h-auto flex flex-col items-center space-y-2 bg-gradient-to-r from-[#f20789] to-pink-600 text-white hover:opacity-90 transition-all"
          >
            <Zap className="w-6 h-6 text-white" />
            <span className="font-medium">Create Step-by-Step</span>
            <span className="text-xs text-white/80">Interactive guided flow</span>
          </Button>
        </motion.div>

        {/* Activity Types Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {activityTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="group cursor-pointer"
            >
              <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${type.color} flex items-center justify-center text-white shadow-lg`}>
                      {type.icon}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedType(type);
                        setCreateDialogOpen(true);
                      }}
                      className={`bg-gradient-to-r ${type.color} hover:opacity-90 text-white border-0`}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Create
                    </Button>
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-[#f20789] transition-colors">
                    {type.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {type.description}
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Key Features:</h4>
                      <div className="flex flex-wrap gap-1">
                        {type.features.map((feature, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Examples:</h4>
                      <ul className="text-xs text-gray-600 space-y-1">
                        {type.examples.map((example, idx) => (
                          <li key={idx} className="flex items-center">
                            <div className="w-1 h-1 bg-gray-400 rounded-full mr-2" />
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Community & Sharing Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-gradient-to-r from-[#f20789] to-pink-600 border-0 text-white">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Community & Sharing</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant="secondary"
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                  onClick={() => setLocation('/explore')}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Browse Activities
                </Button>
                <Button
                  variant="secondary"
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                  onClick={() => setLocation('/partnership-chat')}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Find Partners
                </Button>
                <Button
                  variant="secondary"
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                  onClick={() => setLocation('/ai-agent')}
                >
                  <Brain className="w-4 h-4 mr-2" />
                  AI Coach
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Create Activity Dialog */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                {selectedType?.icon}
                <span>Create New {selectedType?.name}</span>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Title *</label>
                  <Input
                    placeholder={`Enter your ${selectedType?.name.toLowerCase()} title`}
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-white"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Description *</label>
                  <Textarea
                    placeholder="Describe your activity and what participants will achieve"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="bg-white min-h-[100px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Focus Area</label>
                    <Select value={formData.focusArea} onValueChange={(value) => setFormData(prev => ({ ...prev, focusArea: value }))}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Choose area" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {focusAreas.map(area => (
                          <SelectItem key={area.id} value={area.id}>
                            <div className="flex items-center space-x-2">
                              {area.icon}
                              <span>{area.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Difficulty</label>
                    <Select value={formData.difficulty} onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}>
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Duration (days)</label>
                    <Input
                      type="number"
                      min="1"
                      max="365"
                      value={formData.estimatedDuration}
                      onChange={(e) => setFormData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) || 7 }))}
                      className="bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Milestones (Optional)
                  </label>
                  <div className="space-y-2">
                    {formData.milestones.map((milestone, index) => (
                      <Input
                        key={index}
                        placeholder={`Milestone ${index + 1}`}
                        value={milestone}
                        onChange={(e) => {
                          const newMilestones = [...formData.milestones];
                          newMilestones[index] = e.target.value;
                          setFormData(prev => ({ ...prev, milestones: newMilestones }));
                        }}
                        className="bg-white"
                      />
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData(prev => ({ ...prev, milestones: [...prev.milestones, ''] }))}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Milestone
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCreateDialogOpen(false);
                    setSelectedType(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateActivity}
                  className="bg-gradient-to-r from-[#f20789] to-pink-600 hover:opacity-90 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create {selectedType?.name}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Share Activity Dialog */}
        <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
          <DialogContent className="max-w-md bg-white">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Share2 className="w-5 h-5" />
                <span>Share Activity</span>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-[#f20789] to-pink-600 flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{formData.title}</h3>
                  <p className="text-sm text-gray-600">{formData.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => handleShareActivity(1, `Join me in my ${selectedType?.name}: "${formData.title}"`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Share to Telegram
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(`Check out my new ${selectedType?.name}: "${formData.title}" on NALI!`);
                    toast({
                      title: "Copied to clipboard!",
                      description: "Activity link has been copied."
                    });
                  }}
                  className="w-full"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Copy Link
                </Button>
              </div>

              <div className="pt-4 border-t">
                <Button
                  variant="ghost"
                  onClick={() => setShareDialogOpen(false)}
                  className="w-full"
                >
                  Done
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}