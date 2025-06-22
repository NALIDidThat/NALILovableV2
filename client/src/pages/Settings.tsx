import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { 
  ArrowLeft, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  HelpCircle, 
  Info,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Vibrate,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  MessageSquare,
  Trophy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useTelegram } from '@/hooks/use-telegram';
import { triggerHapticFeedback } from '@/lib/telegram';
import { soundManager, playSound } from '@/lib/sounds';
import { Slider } from '@/components/ui/slider';

interface SettingsSection {
  id: string;
  title: string;
  description?: string;
  icon: React.ComponentType<any>;
  items: SettingsItem[];
}

interface SettingsItem {
  id: string;
  title: string;
  description?: string;
  type: 'toggle' | 'select' | 'action' | 'navigation' | 'slider';
  value?: boolean | string | number;
  options?: { label: string; value: string }[];
  action?: () => void;
  path?: string;
}

export default function Settings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const userId = localStorage.getItem('nali_user_id');
  
  // Settings state
  const [settings, setSettings] = useState({
    notifications: {
      pushNotifications: true,
      emailNotifications: false,
      telegramNotifications: true,
      goalReminders: true,
      partnerUpdates: true,
      weeklyProgress: true,
      achievements: true
    },
    appearance: {
      theme: 'light',
      colorScheme: 'default',
      fontSize: 'medium',
      animations: true
    },
    privacy: {
      profileVisibility: 'friends',
      progressSharing: true,
      dataCollection: true,
      analytics: true
    },
    accessibility: {
      hapticFeedback: true,
      soundEffects: soundManager.isAudioEnabled(),
      soundVolume: soundManager.getVolume() * 100,
      highContrast: false,
      largeText: false,
      voiceAssistant: false
    },
    language: 'en',
    timezone: 'auto'
  });

  const handleSettingChange = (section: string, key: string, value: any) => {
    setSettings(prev => {
      if (section === 'language' || section === 'timezone') {
        return {
          ...prev,
          [section]: value
        };
      }
      
      const currentSection = prev[section as keyof typeof prev] as Record<string, any>;
      return {
        ...prev,
        [section]: {
          ...currentSection,
          [key]: value
        }
      };
    });
    
    // Handle sound settings specifically
    if (section === 'accessibility') {
      if (key === 'soundEffects') {
        soundManager.setEnabled(value);
        localStorage.setItem('soundEnabled', value.toString());
        if (value) {
          playSound.success();
        }
      } else if (key === 'soundVolume') {
        soundManager.setVolume(value / 100);
        localStorage.setItem('soundVolume', (value / 100).toString());
      }
    }
    
    triggerHapticFeedback('light');
    toast({
      title: "Settings updated",
      description: "Your preferences have been saved.",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('nali_user_id');
    triggerHapticFeedback('medium');
    toast({
      title: "Signed out",
      description: "You have been successfully signed out.",
    });
    setLocation('/auth');
  };

  const settingsSections: SettingsSection[] = [
    {
      id: 'account',
      title: 'Account',
      description: 'Manage your account settings and preferences',
      icon: User,
      items: [
        {
          id: 'profile',
          title: 'Edit Profile',
          description: 'Update your personal information',
          type: 'navigation',
          path: '/profile'
        },
        {
          id: 'achievements',
          title: 'Achievements',
          description: 'View and claim your achievements',
          type: 'navigation',
          path: '/achievements'
        },
        {
          id: 'privacy',
          title: 'Privacy Settings',
          description: 'Control who can see your information',
          type: 'navigation',
          path: '/privacy'
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Configure how you receive updates',
      icon: Bell,
      items: [
        {
          id: 'pushNotifications',
          title: 'Push Notifications',
          description: 'Receive notifications on your device',
          type: 'toggle',
          value: settings.notifications.pushNotifications
        },
        {
          id: 'emailNotifications',
          title: 'Email Notifications',
          description: 'Get updates via email',
          type: 'toggle',
          value: settings.notifications.emailNotifications
        },
        {
          id: 'telegramNotifications',
          title: 'Telegram Notifications',
          description: 'Receive notifications in Telegram',
          type: 'toggle',
          value: settings.notifications.telegramNotifications
        },
        {
          id: 'goalReminders',
          title: 'Goal Reminders',
          description: 'Daily reminders about your goals',
          type: 'toggle',
          value: settings.notifications.goalReminders
        },
        {
          id: 'partnerUpdates',
          title: 'Partner Updates',
          description: 'Notifications from accountability partners',
          type: 'toggle',
          value: settings.notifications.partnerUpdates
        },
        {
          id: 'weeklyProgress',
          title: 'Weekly Progress',
          description: 'Weekly summary of your achievements',
          type: 'toggle',
          value: settings.notifications.weeklyProgress
        },
        {
          id: 'achievements',
          title: 'Achievement Alerts',
          description: 'Notifications when you unlock achievements',
          type: 'toggle',
          value: settings.notifications.achievements
        }
      ]
    },
    {
      id: 'appearance',
      title: 'Appearance',
      description: 'Customize the look and feel',
      icon: Palette,
      items: [
        {
          id: 'theme',
          title: 'Theme',
          description: 'Choose between light and dark mode',
          type: 'select',
          value: settings.appearance.theme,
          options: [
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
            { label: 'Auto', value: 'auto' }
          ]
        },
        {
          id: 'colorScheme',
          title: 'Color Scheme',
          description: 'Select your preferred color palette',
          type: 'select',
          value: settings.appearance.colorScheme,
          options: [
            { label: 'Default (NALI Pink)', value: 'default' },
            { label: 'Blue Ocean', value: 'blue' },
            { label: 'Green Forest', value: 'green' },
            { label: 'Purple Galaxy', value: 'purple' }
          ]
        },
        {
          id: 'fontSize',
          title: 'Font Size',
          description: 'Adjust text size for better readability',
          type: 'select',
          value: settings.appearance.fontSize,
          options: [
            { label: 'Small', value: 'small' },
            { label: 'Medium', value: 'medium' },
            { label: 'Large', value: 'large' },
            { label: 'Extra Large', value: 'xl' }
          ]
        },
        {
          id: 'animations',
          title: 'Animations',
          description: 'Enable smooth transitions and effects',
          type: 'toggle',
          value: settings.appearance.animations
        }
      ]
    },
    {
      id: 'accessibility',
      title: 'Accessibility',
      description: 'Make NALI more accessible',
      icon: Shield,
      items: [
        {
          id: 'hapticFeedback',
          title: 'Haptic Feedback',
          description: 'Vibration feedback for interactions',
          type: 'toggle',
          value: settings.accessibility.hapticFeedback
        },
        {
          id: 'soundEffects',
          title: 'Sound Effects',
          description: 'Audio feedback for actions',
          type: 'toggle',
          value: settings.accessibility.soundEffects
        },
        ...(settings.accessibility.soundEffects ? [{
          id: 'soundVolume',
          title: 'Sound Volume',
          description: 'Adjust the volume of sound effects',
          type: 'slider' as const,
          value: settings.accessibility.soundVolume
        }] : []),
        {
          id: 'highContrast',
          title: 'High Contrast',
          description: 'Increase contrast for better visibility',
          type: 'toggle',
          value: settings.accessibility.highContrast
        },
        {
          id: 'largeText',
          title: 'Large Text',
          description: 'Use larger text throughout the app',
          type: 'toggle',
          value: settings.accessibility.largeText
        },
        {
          id: 'voiceAssistant',
          title: 'Voice Assistant',
          description: 'Enable voice-guided navigation',
          type: 'toggle',
          value: settings.accessibility.voiceAssistant
        }
      ]
    },
    {
      id: 'language',
      title: 'Language & Region',
      description: 'Set your language and regional preferences',
      icon: Globe,
      items: [
        {
          id: 'language',
          title: 'Language',
          description: 'Choose your preferred language',
          type: 'select',
          value: settings.language,
          options: [
            { label: 'English', value: 'en' },
            { label: 'Spanish', value: 'es' },
            { label: 'French', value: 'fr' },
            { label: 'German', value: 'de' },
            { label: 'Chinese', value: 'zh' },
            { label: 'Japanese', value: 'ja' }
          ]
        },
        {
          id: 'timezone',
          title: 'Timezone',
          description: 'Set your timezone for accurate scheduling',
          type: 'select',
          value: settings.timezone,
          options: [
            { label: 'Auto-detect', value: 'auto' },
            { label: 'UTC', value: 'utc' },
            { label: 'US Eastern', value: 'us-eastern' },
            { label: 'US Pacific', value: 'us-pacific' },
            { label: 'Europe/London', value: 'europe-london' },
            { label: 'Asia/Tokyo', value: 'asia-tokyo' }
          ]
        }
      ]
    },
    {
      id: 'support',
      title: 'Support & About',
      description: 'Get help and learn more about NALI',
      icon: HelpCircle,
      items: [
        {
          id: 'help',
          title: 'Help Center',
          description: 'Find answers to common questions',
          type: 'navigation',
          path: '/help'
        },
        {
          id: 'contact',
          title: 'Contact Support',
          description: 'Get in touch with our team',
          type: 'navigation',
          path: '/contact'
        },
        {
          id: 'feedback',
          title: 'Send Feedback',
          description: 'Help us improve NALI',
          type: 'action',
          action: () => {
            toast({
              title: "Feedback",
              description: "Feedback form will open soon.",
            });
          }
        },
        {
          id: 'about',
          title: 'About NALI',
          description: 'Learn more about our mission',
          type: 'navigation',
          path: '/about'
        },
        {
          id: 'terms',
          title: 'Terms of Service',
          description: 'Read our terms and conditions',
          type: 'navigation',
          path: '/terms'
        },
        {
          id: 'privacy-policy',
          title: 'Privacy Policy',
          description: 'Understand how we protect your data',
          type: 'navigation',
          path: '/privacy-policy'
        }
      ]
    }
  ];

  const renderSettingItem = (section: SettingsSection, item: SettingsItem) => {
    // Special handling for sound volume slider
    if (item.id === 'soundVolume') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-gray-900">{item.title}</Label>
            <span className="text-sm text-gray-600">{Math.round(settings.accessibility.soundVolume)}%</span>
          </div>
          {item.description && (
            <p className="text-xs text-gray-500">{item.description}</p>
          )}
          <Slider
            value={[settings.accessibility.soundVolume]}
            onValueChange={(value) => handleSettingChange(section.id, item.id, value[0])}
            max={100}
            min={0}
            step={5}
            className="w-full"
          />
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => playSound.click()}
              className="text-xs px-3 py-1 h-7"
            >
              Test Sound
            </Button>
          </div>
        </div>
      );
    }

    switch (item.type) {
      case 'toggle':
        return (
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-gray-900">{item.title}</Label>
              {item.description && (
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              )}
            </div>
            <Switch
              checked={item.value as boolean}
              onCheckedChange={(checked) => handleSettingChange(section.id, item.id, checked)}
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-900">{item.title}</Label>
            {item.description && (
              <p className="text-xs text-gray-500">{item.description}</p>
            )}
            <Select
              value={item.value as string}
              onValueChange={(value) => handleSettingChange(section.id, item.id, value)}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {item.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'navigation':
        return (
          <button
            onClick={() => {
              triggerHapticFeedback('light');
              if (item.path) setLocation(item.path);
            }}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">{item.title}</p>
              {item.description && (
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              )}
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        );

      case 'action':
        return (
          <button
            onClick={() => {
              triggerHapticFeedback('light');
              if (item.action) item.action();
            }}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">{item.title}</p>
              {item.description && (
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              )}
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="text-gray-600 hover:text-gray-900 p-2"
            >
              <ArrowLeft size={20} />
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
          </div>
        </div>
      </motion.div>

      <div className="p-4 pb-20 space-y-6">
        {/* User Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={telegramUser?.photo_url} />
                  <AvatarFallback className="bg-[#f20789] text-white text-lg">
                    {telegramUser?.first_name?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {telegramUser?.first_name && telegramUser?.last_name 
                      ? `${telegramUser.first_name} ${telegramUser.last_name}`
                      : telegramUser?.username || 'User'}
                  </h2>
                  <p className="text-gray-500">@{telegramUser?.username || 'username'}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    {userId && <Badge variant="outline">ID: {userId.slice(-8)}</Badge>}
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>
        </motion.div>

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + (sectionIndex * 0.05) }}
          >
            <Card className="bg-white">
              <CardHeader className="pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <section.icon size={20} className="text-gray-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{section.title}</CardTitle>
                    {section.description && (
                      <CardDescription className="text-sm">{section.description}</CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {section.items.map((item, itemIndex) => (
                  <div key={item.id}>
                    {renderSettingItem(section, item)}
                    {itemIndex < section.items.length - 1 && (
                      <Separator className="my-4" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Logout Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-white">
            <CardContent className="p-4">
              <Button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
              >
                <LogOut size={16} className="mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* App Version */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center py-4"
        >
          <p className="text-xs text-gray-400">NALI v1.0.0</p>
          <p className="text-xs text-gray-400 mt-1">Made with ❤️ for your growth journey</p>
        </motion.div>
      </div>
    </div>
  );
}