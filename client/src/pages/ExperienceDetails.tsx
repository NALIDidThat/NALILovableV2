import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar,
  Clock,
  MapPin,
  Users,
  Trophy,
  CheckCircle,
  Share,
  BookmarkPlus,
  Video,
  Star,
  Target,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useTelegram } from '@/hooks/use-telegram';

interface ExperienceDetails {
  id: string;
  title: string;
  description: string;
  host: {
    name: string;
    avatar?: string;
    role: string;
  };
  date: string;
  time: string;
  timezone: string;
  duration: string;
  location: 'online' | 'offline';
  locationDetails?: string;
  price: number;
  currency: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  maxParticipants?: number;
  currentParticipants: number;
  xpReward: number;
  skills: string[];
  requirements: string[];
  isRegistered: boolean;
  status: 'upcoming' | 'live' | 'completed' | 'cancelled';
  imageUrl?: string;
  tags: string[];
}

export default function ExperienceDetails() {
  const [, setLocation] = useLocation();
  const { id } = useParams();
  const { user: telegramUser } = useTelegram();
  const [experience, setExperience] = useState<ExperienceDetails | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Mock experience data - replace with real API call
  useEffect(() => {
    const mockExperience: ExperienceDetails = {
      id: id || '1',
      title: 'Morning Workout Challenge',
      description: "Transform your mornings and build lasting fitness habits with our 7-day intensive workout challenge. This experience combines guided exercises, mindfulness practices, and accountability partnerships to help you develop a sustainable morning routine that energizes your entire day.",
      host: {
        name: 'NALI Fitness Coach',
        avatar: '',
        role: 'Certified Personal Development Coach'
      },
      date: 'Mon, 22 Jul',
      time: '6:00 AM - 7:00 AM',
      timezone: 'Your Local Time',
      duration: '7 days',
      location: 'online',
      locationDetails: 'Join through NALI app',
      price: 0,
      currency: 'USD',
      category: 'Health & Fitness',
      difficulty: 'beginner',
      maxParticipants: 50,
      currentParticipants: 32,
      xpReward: 250,
      skills: ['Habit Formation', 'Physical Fitness', 'Morning Routines', 'Self-Discipline'],
      requirements: ['Commitment to daily participation', 'Basic fitness level', 'Access to workout space'],
      isRegistered: false,
      status: 'upcoming',
      imageUrl: '/api/placeholder-image',
      tags: ['Free', 'Health', 'Habit Building', 'Morning Routine']
    };

    setExperience(mockExperience);

    // Calculate time left until event (mock countdown)
    const updateCountdown = () => {
      const now = new Date().getTime();
      const eventTime = now + (39 * 24 * 60 * 60 * 1000) + (19 * 60 * 60 * 1000) + (45 * 60 * 1000) + (27 * 1000);
      const distance = eventTime - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [id]);

  const handleRegister = async () => {
    if (!experience) return;
    
    setIsRegistering(true);
    triggerHapticFeedback('medium');
    
    try {
      // Mock registration API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setExperience(prev => prev ? { ...prev, isRegistered: true, currentParticipants: prev.currentParticipants + 1 } : null);
      triggerHapticFeedback('medium');
    } catch (error) {
      console.error('Registration failed:', error);
      triggerHapticFeedback('heavy');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleShare = () => {
    triggerHapticFeedback('light');
    if (navigator.share) {
      navigator.share({
        title: experience?.title,
        text: experience?.description,
        url: window.location.href,
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'live': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!experience) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading experience details...</p>
        </div>
      </div>
    );
  }

  const progressPercentage = experience.maxParticipants ? (experience.currentParticipants / experience.maxParticipants) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 sticky top-0 z-50"
      >
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Go back to where user came from or dashboard if unclear
              const referrer = document.referrer;
              if (referrer && referrer.includes('profile')) {
                setLocation('/profile');
              } else if (referrer && referrer.includes('explore')) {
                setLocation('/explore');
              } else {
                setLocation('/dashboard');
              }
            }}
            className="p-2 hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="p-2 hover:bg-gray-100"
            >
              <Share size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-100"
            >
              <BookmarkPlus size={20} />
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-xl overflow-hidden h-48"
          style={{ background: 'linear-gradient(135deg, #f20789 0%, #8e44ad 50%, #3498db 100%)' }}
        >
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center space-x-2 mb-2">
              {experience.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="bg-white/20 text-white border-white/30">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{experience.title}</h1>
          </div>
        </motion.div>

        {/* Host Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={experience.host.avatar} />
                  <AvatarFallback style={{ backgroundColor: '#fdf2f8', color: '#f20789' }}>
                    {experience.host.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-gray-900">Hosted by {experience.host.name}</p>
                  <p className="text-sm text-gray-600">{experience.host.role}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Event Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white">
            <CardContent className="p-4 space-y-4">
              {/* Date & Time */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fdf2f8', color: '#f20789' }}>
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{experience.date}</p>
                  <p className="text-sm text-gray-600">{experience.time} ({experience.timezone})</p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fdf2f8', color: '#f20789' }}>
                  {experience.location === 'online' ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 capitalize">{experience.location}</p>
                  <p className="text-sm text-gray-600">{experience.locationDetails}</p>
                </div>
              </div>

              {/* Participants */}
              {experience.maxParticipants && (
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#fdf2f8', color: '#f20789' }}>
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {experience.currentParticipants} / {experience.maxParticipants} participants
                    </p>
                    <Progress value={progressPercentage} className="mt-1 h-2" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Countdown Timer */}
        {experience.status === 'upcoming' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-4">
                <p className="text-sm font-medium text-gray-900 mb-3">Challenge starts in:</p>
                <div className="grid grid-cols-4 gap-2">
                  <div className="text-center">
                    <div className="w-12 h-12 text-white rounded-lg flex items-center justify-center font-bold text-lg mx-auto" style={{ backgroundColor: '#f20789' }}>
                      {timeLeft.days}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">DAY</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 text-white rounded-lg flex items-center justify-center font-bold text-lg mx-auto" style={{ backgroundColor: '#8e44ad' }}>
                      {timeLeft.hours}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">HRS</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 text-white rounded-lg flex items-center justify-center font-bold text-lg mx-auto" style={{ backgroundColor: '#f20789' }}>
                      {timeLeft.minutes}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">MIN</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 text-white rounded-lg flex items-center justify-center font-bold text-lg mx-auto" style={{ backgroundColor: '#8e44ad' }}>
                      {timeLeft.seconds}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">SEC</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* About Event */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-lg">About Event</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">
              <p className="text-gray-600 leading-relaxed">{experience.description}</p>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Category</p>
                  <Badge style={{ backgroundColor: '#fdf2f8', color: '#f20789', borderColor: '#f20789' }}>
                    {experience.category}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Difficulty</p>
                  <Badge className={getDifficultyColor(experience.difficulty)}>
                    {experience.difficulty}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Duration</p>
                  <p className="text-sm text-gray-900">{experience.duration}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">XP Reward</p>
                  <div className="flex items-center" style={{ color: '#f20789' }}>
                    <Trophy className="w-4 h-4 mr-1" />
                    <span className="font-bold">{experience.xpReward}</span>
                  </div>
                </div>
              </div>

              {experience.skills.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">What you'll learn</p>
                    <div className="flex flex-wrap gap-2">
                      {experience.skills.map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          <Target className="w-3 h-3 mr-1" />
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Price & Registration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="sticky bottom-0 bg-white border-t border-gray-200 p-4 -mx-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Ticket</p>
              <p className="text-2xl font-bold text-gray-900">
                {experience.price === 0 ? 'Free' : `${experience.currency} ${experience.price}`}
              </p>
            </div>
            <Badge className={getStatusColor(experience.status)}>
              {experience.status}
            </Badge>
          </div>
          
          <Button
            onClick={handleRegister}
            disabled={isRegistering || experience.isRegistered || experience.status !== 'upcoming'}
            className="w-full text-white font-semibold py-3 rounded-lg"
            style={{ 
              background: 'linear-gradient(135deg, #f20789 0%, #8e44ad 100%)'
            }}
          >
            {isRegistering ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Joining Challenge...
              </div>
            ) : experience.isRegistered ? (
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Joined Challenge
              </div>
            ) : experience.status === 'upcoming' ? (
              'Join Challenge'
            ) : (
              'Challenge Closed'
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}