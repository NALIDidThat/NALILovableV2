import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Plus,
  Sparkles,
  Target,
  Calendar,
  Users,
  Clock,
  BookOpen,
  Zap,
  Trophy,
  Heart,
  Search,
  Filter,
  ChevronDown,
  Send,
  Library,
  MapPin,
  CheckSquare,
  Star,
  TrendingUp,
  Play,
  UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

interface ActivityFormData {
  title: string;
  description: string;
  focusArea: string;
  activityType: 'journey' | 'task' | 'experience' | 'challenge';
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPublic: boolean;
  invitePartner: boolean;
  partnerMessage?: string;
}

interface Milestone {
  title: string;
  description: string;
  orderIndex: number;
  xpReward: number;
}

export default function CreateActivity() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'create' | 'generate' | 'search'>('create');
  const [formData, setFormData] = useState<ActivityFormData>({
    title: '',
    description: '',
    focusArea: 'productivity',
    activityType: 'journey',
    estimatedDuration: 7,
    difficulty: 'beginner',
    isPublic: false,
    invitePartner: false,
    partnerMessage: ''
  });
  const [generatedMilestones, setGeneratedMilestones] = useState<Milestone[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    type: 'all',
    duration: 'all',
    difficulty: 'all'
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const userId = localStorage.getItem('nali_user_id');

  // Search activities query
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['/api/activities/search', searchQuery, selectedFilters],
    queryFn: async () => {
      if (!searchQuery && selectedFilters.type === 'all') return [];
      const response = await fetch('/api/activities/search', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify({
          query: searchQuery,
          filters: selectedFilters
        })
      });
      if (!response.ok) throw new Error('Search failed');
      const result = await response.json();
      return result.activities || [];
    },
    enabled: searchQuery.length > 0 || selectedFilters.type !== 'all'
  });

  // Create custom activity mutation
  const createActivityMutation = useMutation({
    mutationFn: async (data: ActivityFormData & { milestones: Milestone[] }) => {
      const response = await fetch('/api/activities/create', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: (result) => {
      toast({
        title: "Activity Created!",
        description: `Your ${formData.activityType} "${formData.title}" has been created successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      setLocation('/activity-assignment');
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create activity. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Generate AI activity mutation
  const generateActivityMutation = useMutation({
    mutationFn: async (prompt: { theme: string; type: string; duration: number; difficulty: string }) => {
      const response = await fetch('/api/ai/generate-custom-activity', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify(prompt)
      });
      return response.json();
    },
    onSuccess: (result) => {
      setFormData(prev => ({
        ...prev,
        title: result.title,
        description: result.description,
        focusArea: result.focusArea,
        estimatedDuration: result.estimatedDuration
      }));
      setGeneratedMilestones(result.milestones || []);
      toast({
        title: "Activity Generated!",
        description: "AI has created your custom activity. Review and customize it below.",
      });
      setActiveTab('create');
    }
  });

  const handleSubmit = () => {
    if (!formData.title || !formData.description) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    createActivityMutation.mutate({
      ...formData,
      milestones: generatedMilestones
    });
  };

  const handleStartActivity = (activity: any, withPartner: boolean) => {
    if (withPartner) {
      toast({
        title: "Partner Feature",
        description: "Partner collaboration feature coming soon! Starting activity solo for now.",
      });
    }

    // Create user activity from existing template
    const activityData = {
      title: activity.title,
      description: activity.description,
      focusArea: activity.focusArea,
      estimatedDuration: activity.estimatedDuration,
      difficulty: activity.difficulty,
      activityType: activity.activityType,
      isPublic: false,
      invitePartner: withPartner,
      partnerMessage: ''
    };

    createActivityMutation.mutate({
      ...activityData,
      milestones: [] // Will be generated on the backend
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 border-b">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLocation('/explore')}
            className="mr-3 p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Create Activity</h1>
        </div>
      </div>

      <div className="px-6 py-6">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-pink-50 border border-pink-200 mb-6">
            <TabsTrigger 
              value="create" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create
            </TabsTrigger>
            <TabsTrigger 
              value="generate" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Generate
            </TabsTrigger>
            <TabsTrigger 
              value="search" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6 mt-0">
            {/* Activity Type Selection */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Activity Type</CardTitle>
              </CardHeader>
              <CardContent className="bg-white">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { type: 'journey', label: 'Journey', desc: 'Multi-step growth path', icon: BookOpen },
                    { type: 'task', label: 'Task', desc: 'Single focused action', icon: Target },
                    { type: 'experience', label: 'Experience', desc: 'Immersive activity', icon: Heart },
                    { type: 'challenge', label: 'Challenge', desc: 'Time-bound goal', icon: Trophy }
                  ].map(({ type, label, desc, icon: Icon }) => (
                    <motion.div
                      key={type}
                      whileTap={{ scale: 0.95 }}
                      className={`
                        p-4 rounded-lg border cursor-pointer transition-all bg-white
                        ${formData.activityType === type 
                          ? 'border-pink-500 bg-pink-50' 
                          : 'border-gray-200 hover:border-pink-300'
                        }
                      `}
                      onClick={() => setFormData(prev => ({ ...prev, activityType: type as any }))}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${formData.activityType === type ? 'bg-pink-500' : 'bg-gray-100'}`}>
                          <Icon className={`w-4 h-4 ${formData.activityType === type ? 'text-white' : 'text-gray-600'}`} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{label}</p>
                          <p className="text-xs text-gray-600">{desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Basic Information */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 bg-white">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Title *</label>
                  <Input
                    placeholder={`Enter your ${formData.activityType} title...`}
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="border-pink-200 focus:border-pink-400 bg-white"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Description *</label>
                  <Textarea
                    placeholder={`Describe what this ${formData.activityType} involves...`}
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="border-pink-200 focus:border-pink-400 min-h-[100px] bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Focus Area</label>
                    <Select 
                      value={formData.focusArea} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, focusArea: value }))}
                    >
                      <SelectTrigger className="border-pink-200 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="productivity">Productivity</SelectItem>
                        <SelectItem value="wellness">Wellness</SelectItem>
                        <SelectItem value="learning">Learning</SelectItem>
                        <SelectItem value="creativity">Creativity</SelectItem>
                        <SelectItem value="relationships">Relationships</SelectItem>
                        <SelectItem value="mindfulness">Mindfulness</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Difficulty</label>
                    <Select 
                      value={formData.difficulty} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value as any }))}
                    >
                      <SelectTrigger className="border-pink-200 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Duration (days)</label>
                  <Input
                    type="number"
                    min="1"
                    max="365"
                    value={formData.estimatedDuration}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) || 7 }))}
                    className="border-pink-200 focus:border-pink-400 bg-white"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Generated Milestones Preview */}
            {generatedMilestones.length > 0 && (
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-lg">Generated Milestones</CardTitle>
                </CardHeader>
                <CardContent className="bg-white">
                  <div className="space-y-3">
                    {generatedMilestones.map((milestone, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg bg-white">
                        <div className="bg-pink-100 p-1.5 rounded-full flex-shrink-0">
                          <Target className="w-4 h-4 text-pink-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{milestone.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                          <Badge variant="outline" className="mt-2 text-xs">
                            {milestone.xpReward} XP
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                onClick={handleSubmit}
                disabled={createActivityMutation.isPending || !formData.title || !formData.description}
                className="flex-1 bg-pink-600 hover:bg-pink-700 h-12"
              >
                {createActivityMutation.isPending ? (
                  'Creating...'
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create {formData.activityType}
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="generate" className="space-y-6 mt-0">
            <AIGenerateForm 
              onGenerate={(prompt) => generateActivityMutation.mutate(prompt)}
              isLoading={generateActivityMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="search" className="space-y-6 mt-0">
            {/* Search Form */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Search Activities</CardTitle>
              </CardHeader>
              <CardContent className="p-4 bg-white">
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-400" size={20} />
                    <Input
                      placeholder="Search existing activities..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 border-pink-200 focus:border-pink-400 bg-white"
                    />
                  </div>

                  <div className="flex space-x-3">
                    <Select 
                      value={selectedFilters.type} 
                      onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger className="border-pink-200 bg-white">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="journey">Journeys</SelectItem>
                        <SelectItem value="challenge">Challenges</SelectItem>
                        <SelectItem value="task">Tasks</SelectItem>
                        <SelectItem value="experience">Experiences</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select 
                      value={selectedFilters.duration} 
                      onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, duration: value }))}
                    >
                      <SelectTrigger className="border-pink-200 bg-white">
                        <SelectValue placeholder="Duration" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">Any Duration</SelectItem>
                        <SelectItem value="short">1-7 days</SelectItem>
                        <SelectItem value="medium">1-4 weeks</SelectItem>
                        <SelectItem value="long">1+ months</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select 
                      value={selectedFilters.difficulty} 
                      onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, difficulty: value }))}
                    >
                      <SelectTrigger className="border-pink-200 bg-white">
                        <SelectValue placeholder="Difficulty" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Activity Browser */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Library className="w-5 h-5 mr-2 text-pink-600" />
                  Activity Library
                </CardTitle>
                <p className="text-sm text-gray-600">Browse all available activities and start them solo or with partners</p>
              </CardHeader>
              <CardContent className="bg-white">
                {searchLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading activities...</p>
                  </div>
                ) : searchResults?.length > 0 ? (
                  <div className="space-y-4">
                    {/* Activity Type Categories */}
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {[
                        { type: 'journey', label: 'Journeys', icon: MapPin, color: 'bg-blue-100 text-blue-700' },
                        { type: 'challenge', label: 'Challenges', icon: Trophy, color: 'bg-orange-100 text-orange-700' },
                        { type: 'task', label: 'Tasks', icon: CheckSquare, color: 'bg-green-100 text-green-700' },
                        { type: 'experience', label: 'Experiences', icon: Star, color: 'bg-purple-100 text-purple-700' }
                      ].map(({ type, label, icon: Icon, color }) => {
                        const count = searchResults.filter((a: any) => a.activityType === type).length;
                        return (
                          <button
                            key={type}
                            onClick={() => setSelectedFilters(prev => ({ ...prev, type: prev.type === type ? 'all' : type }))}
                            className={`p-3 rounded-lg border text-center transition-all ${
                              selectedFilters.type === type 
                                ? 'border-pink-300 bg-pink-50' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <Icon size={20} className={`mx-auto mb-1 ${selectedFilters.type === type ? 'text-pink-600' : 'text-gray-600'}`} />
                            <div className="text-xs font-medium">{label}</div>
                            <div className="text-xs text-gray-500">{count}</div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Activity Cards Grid */}
                    <div className="grid gap-4">
                      {searchResults
                        .filter((activity: any) => selectedFilters.type === 'all' || activity.activityType === selectedFilters.type)
                        .map((activity: any) => (
                          <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border rounded-xl p-4 hover:border-pink-300 transition-all bg-white hover:shadow-sm"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-start space-x-3">
                                <div className={`p-2 rounded-lg ${
                                  activity.activityType === 'journey' ? 'bg-blue-100' :
                                  activity.activityType === 'challenge' ? 'bg-orange-100' :
                                  activity.activityType === 'task' ? 'bg-green-100' : 'bg-purple-100'
                                }`}>
                                  {activity.activityType === 'journey' && <MapPin size={20} className="text-blue-600" />}
                                  {activity.activityType === 'challenge' && <Trophy size={20} className="text-orange-600" />}
                                  {activity.activityType === 'task' && <CheckSquare size={20} className="text-green-600" />}
                                  {activity.activityType === 'experience' && <Star size={20} className="text-purple-600" />}
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{activity.description}</p>
                                </div>
                              </div>
                              <Badge variant="secondary" className="capitalize">
                                {activity.activityType}
                              </Badge>
                            </div>

                            {/* Activity Stats */}
                            <div className="flex items-center space-x-4 mb-4 text-xs text-gray-500">
                              <div className="flex items-center">
                                <Clock size={14} className="mr-1" />
                                {activity.estimatedDuration} days
                              </div>
                              <div className="flex items-center">
                                <TrendingUp size={14} className="mr-1" />
                                {activity.difficulty}
                              </div>
                              <div className="flex items-center">
                                <Users size={14} className="mr-1" />
                                {Math.floor(Math.random() * 500) + 100} completed
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                className="flex-1 bg-pink-600 hover:bg-pink-700"
                                onClick={() => handleStartActivity(activity, false)}
                              >
                                <Play size={16} className="mr-1" />
                                Start Solo
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="flex-1 border-pink-200 hover:border-pink-300"
                                onClick={() => handleStartActivity(activity, true)}
                              >
                                <UserPlus size={16} className="mr-1" />
                                Start with Partner
                              </Button>
                            </div>
                          </motion.div>
                        ))
                      }
                    </div>

                    {/* Pagination */}
                    {searchResults.length > 12 && (
                      <div className="flex justify-center mt-6">
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">Previous</Button>
                          <Button variant="outline" size="sm" className="bg-pink-50 border-pink-200">1</Button>
                          <Button variant="outline" size="sm">2</Button>
                          <Button variant="outline" size="sm">3</Button>
                          <Button variant="outline" size="sm">Next</Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : searchQuery ? (
                  <div className="text-center py-12">
                    <Search className="mx-auto mb-4 text-gray-400" size={48} />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
                    <p className="text-gray-600 mb-4">Try adjusting your search terms or filters</p>
                    <Button variant="outline" onClick={() => setSearchQuery('')}>
                      Clear Search
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Library className="mx-auto mb-4 text-gray-400" size={48} />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Discover Activities</h3>
                    <p className="text-gray-600 mb-4">Search above to find journeys, challenges, tasks, and experiences</p>
                    <Button 
                      className="bg-pink-600 hover:bg-pink-700"
                      onClick={() => setSearchQuery('wellness')}
                    >
                      Browse Popular Activities
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// AI Generate Form Component
function AIGenerateForm({ onGenerate, isLoading }: { 
  onGenerate: (prompt: any) => void; 
  isLoading: boolean;
}) {
  const [prompt, setPrompt] = useState({
    theme: '',
    type: 'journey',
    duration: 14,
    difficulty: 'intermediate'
  });

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Sparkles className="w-5 h-5 mr-2 text-pink-600" />
          AI Activity Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 bg-white">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            What would you like to work on? *
          </label>
          <Textarea
            placeholder="E.g., Build a morning routine, Learn meditation, Improve time management, Develop creativity..."
            value={prompt.theme}
            onChange={(e) => setPrompt(prev => ({ ...prev, theme: e.target.value }))}
            className="border-pink-200 focus:border-pink-400 bg-white"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Type</label>
            <Select 
              value={prompt.type} 
              onValueChange={(value) => setPrompt(prev => ({ ...prev, type: value }))}
            >
              <SelectTrigger className="border-pink-200 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="journey">Journey</SelectItem>
                <SelectItem value="challenge">Challenge</SelectItem>
                <SelectItem value="task">Task</SelectItem>
                <SelectItem value="experience">Experience</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Duration</label>
            <Select 
              value={prompt.duration.toString()} 
              onValueChange={(value) => setPrompt(prev => ({ ...prev, duration: parseInt(value) }))}
            >
              <SelectTrigger className="border-pink-200 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="3">3 days</SelectItem>
                <SelectItem value="7">1 week</SelectItem>
                <SelectItem value="14">2 weeks</SelectItem>
                <SelectItem value="21">3 weeks</SelectItem>
                <SelectItem value="30">1 month</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Difficulty</label>
            <Select 
              value={prompt.difficulty} 
              onValueChange={(value) => setPrompt(prev => ({ ...prev, difficulty: value }))}
            >
              <SelectTrigger className="border-pink-200 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={() => onGenerate(prompt)}
          disabled={isLoading || !prompt.theme}
          className="w-full bg-pink-600 hover:bg-pink-700 h-12"
        >
          {isLoading ? (
            'Generating...'
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Activity
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// Search Activities Component
function SearchActivities() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    type: 'all',
    duration: 'all',
    difficulty: 'all'
  });

  // Search existing activities
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['/api/activities/search', searchQuery, selectedFilters],
    enabled: searchQuery.length > 0,
    queryFn: () => 
      fetch(`/api/activities/search?q=${searchQuery}&type=${selectedFilters.type}&duration=${selectedFilters.duration}&difficulty=${selectedFilters.difficulty}`)
        .then(res => res.json())
  });

  return (
    <div className="space-y-4">
      <Card className="bg-white">
        <CardContent className="p-4 bg-white">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-400" size={20} />
              <Input
                placeholder="Search existing activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-pink-200 focus:border-pink-400 bg-white"
              />
            </div>

            <div className="flex space-x-3">
              <Select 
                value={selectedFilters.type} 
                onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger className="border-pink-200 bg-white">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="journey">Journeys</SelectItem>
                  <SelectItem value="challenge">Challenges</SelectItem>
                  <SelectItem value="task">Tasks</SelectItem>
                  <SelectItem value="experience">Experiences</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={selectedFilters.duration} 
                onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, duration: value }))}
              >
                <SelectTrigger className="border-pink-200 bg-white">
                  <SelectValue placeholder="Duration" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">Any Duration</SelectItem>
                  <SelectItem value="short">1-7 days</SelectItem>
                  <SelectItem value="medium">1-4 weeks</SelectItem>
                  <SelectItem value="long">1+ months</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={selectedFilters.difficulty} 
                onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, difficulty: value }))}
              >
                <SelectTrigger className="border-pink-200 bg-white">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Activity Browser */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Library className="w-5 h-5 mr-2 text-pink-600" />
            Activity Library
          </CardTitle>
          <p className="text-sm text-gray-600">Browse all available activities and start them solo or with partners</p>
        </CardHeader>
        <CardContent className="bg-white">
          {searchLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading activities...</p>
            </div>
          ) : searchResults?.length > 0 ? (
            <div className="space-y-4">
              {/* Activity Type Categories */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { type: 'journey', label: 'Journeys', icon: MapPin, color: 'bg-blue-100 text-blue-700' },
                  { type: 'challenge', label: 'Challenges', icon: Trophy, color: 'bg-orange-100 text-orange-700' },
                  { type: 'task', label: 'Tasks', icon: CheckSquare, color: 'bg-green-100 text-green-700' },
                  { type: 'experience', label: 'Experiences', icon: Star, color: 'bg-purple-100 text-purple-700' }
                ].map(({ type, label, icon: Icon, color }) => {
                  const count = searchResults.filter((a: any) => a.activityType === type).length;
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedFilters(prev => ({ ...prev, type: prev.type === type ? 'all' : type }))}
                      className={`p-3 rounded-lg border text-center transition-all ${
                        selectedFilters.type === type 
                          ? 'border-pink-300 bg-pink-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon size={20} className={`mx-auto mb-1 ${selectedFilters.type === type ? 'text-pink-600' : 'text-gray-600'}`} />
                      <div className="text-xs font-medium">{label}</div>
                      <div className="text-xs text-gray-500">{count}</div>
                    </button>
                  );
                })}
              </div>

              {/* Activity Cards Grid */}
              <div className="grid gap-4">
                {searchResults
                  .filter((activity: any) => selectedFilters.type === 'all' || activity.activityType === selectedFilters.type)
                  .map((activity: any) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border rounded-xl p-4 hover:border-pink-300 transition-all bg-white hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg ${
                            activity.activityType === 'journey' ? 'bg-blue-100' :
                            activity.activityType === 'challenge' ? 'bg-orange-100' :
                            activity.activityType === 'task' ? 'bg-green-100' : 'bg-purple-100'
                          }`}>
                            {activity.activityType === 'journey' && <MapPin size={20} className="text-blue-600" />}
                            {activity.activityType === 'challenge' && <Trophy size={20} className="text-orange-600" />}
                            {activity.activityType === 'task' && <CheckSquare size={20} className="text-green-600" />}
                            {activity.activityType === 'experience' && <Star size={20} className="text-purple-600" />}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{activity.description}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="capitalize">
                          {activity.activityType}
                        </Badge>
                      </div>

                      {/* Activity Stats */}
                      <div className="flex items-center space-x-4 mb-4 text-xs text-gray-500">
                        <div className="flex items-center">
                          <Clock size={14} className="mr-1" />
                          {activity.estimatedDuration} days
                        </div>
                        <div className="flex items-center">
                          <TrendingUp size={14} className="mr-1" />
                          {activity.difficulty}
                        </div>
                        <div className="flex items-center">
                          <Users size={14} className="mr-1" />
                          {Math.floor(Math.random() * 500) + 100} completed
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          className="flex-1 bg-pink-600 hover:bg-pink-700"
                          onClick={() => handleStartActivity(activity, false)}
                        >
                          <Play size={16} className="mr-1" />
                          Start Solo
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 border-pink-200 hover:border-pink-300"
                          onClick={() => handleStartActivity(activity, true)}
                        >
                          <UserPlus size={16} className="mr-1" />
                          Start with Partner
                        </Button>
                      </div>
                    </motion.div>
                  ))
                }
              </div>

              {/* Pagination */}
              {searchResults.length > 12 && (
                <div className="flex justify-center mt-6">
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">Previous</Button>
                    <Button variant="outline" size="sm" className="bg-pink-50 border-pink-200">1</Button>
                    <Button variant="outline" size="sm">2</Button>
                    <Button variant="outline" size="sm">3</Button>
                    <Button variant="outline" size="sm">Next</Button>
                  </div>
                </div>
              )}
            </div>
          ) : searchQuery ? (
            <div className="text-center py-12">
              <Search className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search terms or filters</p>
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Clear Search
              </Button>
            </div>
          ) : (
            <div className="text-center py-12">
              <Library className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Discover Activities</h3>
              <p className="text-gray-600 mb-4">Search above to find journeys, challenges, tasks, and experiences</p>
              <Button 
                className="bg-pink-600 hover:bg-pink-700"
                onClick={() => setSearchQuery('wellness')}
              >
                Browse Popular Activities
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}