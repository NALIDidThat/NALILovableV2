import { useState } from 'react';
import { motion } from 'framer-motion';
import { usePrivy } from '@privy-io/react-auth';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Settings as SettingsIcon, 
  Palette, 
  Bell, 
  Shield, 
  Smartphone, 
  LogOut, 
  User, 
  Wallet,
  ChevronRight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  ArrowLeft
} from 'lucide-react';
import { WalletThemeSelector } from '@/components/wallet/WalletThemeSelector';
import { useWalletTheme } from '@/components/wallet/WalletThemeProvider';
import { triggerHapticFeedback } from '@/lib/telegram';

export default function Settings() {
  const [, setLocation] = useLocation();
  const { logout, user } = usePrivy();
  const { currentTheme } = useWalletTheme();
  const [notifications, setNotifications] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  const handleLogout = () => {
    triggerHapticFeedback('heavy');
    logout();
    setLocation('/auth');
  };

  const renderMainSettings = () => (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm sm:text-base text-gray-600">Customize your NALI experience</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/dashboard')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      {/* Profile Section */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Profile & Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm sm:text-base">
                {user?.telegram?.firstName?.[0] || user?.wallet?.address?.slice(0, 2) || 'U'}
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {user?.telegram?.firstName} {user?.telegram?.lastName}
                </p>
                <p className="text-sm text-gray-600">
                  @{user?.telegram?.username || 'user'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </CardContent>
      </Card>

      {/* Wallet Theme Customization */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-pink-600" />
            Wallet Themes
            <Badge variant="secondary" className="ml-2">New</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Current Theme</p>
              <p className="font-medium text-gray-900">{currentTheme.name}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedSection('themes')}
              className="flex items-center gap-2"
            >
              <Palette className="w-4 h-4" />
              Customize
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Theme Preview */}
          <div 
            className="w-full h-16 rounded-lg relative overflow-hidden"
            style={{ background: currentTheme.primaryGradient }}
          >
            <div className="absolute inset-0 bg-white bg-opacity-10 flex items-center justify-center">
              <Wallet className="w-8 h-8 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-gray-600" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Notifications */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-yellow-600" />
              <div>
                <Label htmlFor="notifications">Push Notifications</Label>
                <p className="text-sm text-gray-600">Get notified about achievements and milestones</p>
              </div>
            </div>
            <Switch
              id="notifications"
              checked={notifications}
              onCheckedChange={(checked) => {
                setNotifications(checked);
                triggerHapticFeedback('light');
              }}
            />
          </div>

          <Separator />

          {/* Haptic Feedback */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-blue-600" />
              <div>
                <Label htmlFor="haptic">Haptic Feedback</Label>
                <p className="text-sm text-gray-600">Feel vibrations for interactions</p>
              </div>
            </div>
            <Switch
              id="haptic"
              checked={hapticFeedback}
              onCheckedChange={(checked) => {
                setHapticFeedback(checked);
                if (checked) triggerHapticFeedback('light');
              }}
            />
          </div>

          <Separator />

          {/* Sound Effects */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {soundEffects ? (
                <Volume2 className="w-5 h-5 text-green-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-gray-400" />
              )}
              <div>
                <Label htmlFor="sounds">Sound Effects</Label>
                <p className="text-sm text-gray-600">Ambient sounds for UI interactions</p>
              </div>
            </div>
            <Switch
              id="sounds"
              checked={soundEffects}
              onCheckedChange={(checked) => {
                setSoundEffects(checked);
                triggerHapticFeedback('light');
              }}
            />
          </div>

          <Separator />

          {/* Dark Mode */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="w-5 h-5 text-purple-600" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-600" />
              )}
              <div>
                <Label htmlFor="darkmode">Dark Mode</Label>
                <p className="text-sm text-gray-600">Switch to dark interface</p>
              </div>
            </div>
            <Switch
              id="darkmode"
              checked={darkMode}
              onCheckedChange={(checked) => {
                setDarkMode(checked);
                triggerHapticFeedback('light');
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            Security & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Wallet Connected</p>
              <p className="text-sm text-gray-600">
                {user?.wallet?.address ? 
                  `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}` : 
                  'No wallet connected'
                }
              </p>
            </div>
            <Wallet className="w-5 h-5 text-green-600" />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Telegram Connected</p>
              <p className="text-sm text-gray-600">
                {user?.telegram?.username ? `@${user.telegram.username}` : 'Not connected'}
              </p>
            </div>
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Navigation */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg text-gray-900">Quick Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <Button
              variant="outline"
              onClick={() => setLocation('/dashboard')}
              className="bg-white border-blue-200 hover:bg-blue-50"
            >
              Dashboard
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation('/profile')}
              className="bg-white border-green-200 hover:bg-green-50"
            >
              Profile
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation('/explore')}
              className="bg-white border-purple-200 hover:bg-purple-50"
            >
              Explore
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation('/ai-agent')}
              className="bg-white border-pink-200 hover:bg-pink-50"
            >
              AI Agent
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card className="bg-white border-red-200">
        <CardContent className="pt-6">
          <Button
            variant="destructive"
            onClick={handleLogout}
            className="w-full flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderThemeSettings = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wallet Themes</h1>
          <p className="text-gray-600">Customize your wallet interface</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelectedSection(null)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <WalletThemeSelector />
    </div>
  );

  return (
    <div className="min-h-screen bg-white mobile-padding pb-20 sm:pb-24">
      <div className="max-w-sm sm:max-w-md lg:max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {selectedSection === 'themes' ? renderThemeSettings() : renderMainSettings()}
        </motion.div>
      </div>
    </div>
  );
}