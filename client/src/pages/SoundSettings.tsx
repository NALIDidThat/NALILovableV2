import { useState, useEffect } from 'react';
import { Volume2, VolumeX, ArrowLeft, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useLocation } from 'wouter';
import { soundManager, playSound } from '@/lib/sounds';

export default function SoundSettings() {
  const [, setLocation] = useLocation();
  const [isEnabled, setIsEnabled] = useState(soundManager.isAudioEnabled());
  const [volume, setVolume] = useState(soundManager.getVolume() * 100);

  useEffect(() => {
    // Load preferences from localStorage
    const savedEnabled = localStorage.getItem('soundEnabled');
    const savedVolume = localStorage.getItem('soundVolume');
    
    if (savedEnabled !== null) {
      const enabled = savedEnabled === 'true';
      setIsEnabled(enabled);
      soundManager.setEnabled(enabled);
    }
    
    if (savedVolume !== null) {
      const vol = parseFloat(savedVolume);
      setVolume(vol * 100);
      soundManager.setVolume(vol);
    }
  }, []);

  const handleToggleSound = (enabled: boolean) => {
    setIsEnabled(enabled);
    soundManager.setEnabled(enabled);
    localStorage.setItem('soundEnabled', enabled.toString());
    
    if (enabled) {
      playSound.success();
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    setVolume(vol);
    soundManager.setVolume(vol / 100);
    localStorage.setItem('soundVolume', (vol / 100).toString());
  };

  const testSounds = [
    { name: 'Click', action: () => playSound.click() },
    { name: 'Success', action: () => playSound.success() },
    { name: 'Button Press', action: () => playSound.buttonPress() },
    { name: 'Milestone Complete', action: () => playSound.milestoneComplete() },
    { name: 'Level Up', action: () => playSound.levelUp() },
    { name: 'Coins Earned', action: () => playSound.coinsEarned() },
    { name: 'Achievement Unlock', action: () => playSound.achievementUnlock() },
    { name: 'Page Transition', action: () => playSound.pageTransition() },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-700/50 sticky top-0 z-10">
        <div className="flex items-center justify-between p-4 max-w-md mx-auto">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => {
              playSound.click();
              setLocation('/profile');
            }}
            className="flex items-center space-x-2"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </Button>
          <h1 className="text-lg font-semibold">Sound Settings</h1>
          <div className="w-16" /> {/* Spacer for centering */}
        </div>
      </div>

      <div className="p-4 max-w-md mx-auto space-y-6">
        {/* Main Sound Settings Card */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-gray-800 dark:text-gray-200">
              {isEnabled ? <Volume2 size={24} className="text-[#f20789]" /> : <VolumeX size={24} className="text-gray-400" />}
              <span>Audio Feedback</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Enable/Disable Sounds */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-200">Sound Effects</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Enable audio feedback for interactions</p>
              </div>
              <Switch
                checked={isEnabled}
                onCheckedChange={handleToggleSound}
              />
            </div>

            {/* Volume Control */}
            {isEnabled && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800 dark:text-gray-200">Volume</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{Math.round(volume)}%</span>
                </div>
                <Slider
                  value={[volume]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  min={0}
                  step={5}
                  className="w-full"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sound Test Card */}
        {isEnabled && (
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-gray-800 dark:text-gray-200">Test Sounds</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {testSounds.map((sound) => (
                  <Button
                    key={sound.name}
                    variant="outline"
                    size="sm"
                    onClick={sound.action}
                    className="flex items-center space-x-2 h-10 bg-white border-gray-200 hover:border-[#f20789] hover:text-[#f20789] transition-colors"
                  >
                    <Play size={14} />
                    <span className="text-xs">{sound.name}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card className="bg-gradient-to-r from-pink-50 to-purple-50 border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 rounded-full bg-[#f20789] mt-2 flex-shrink-0"></div>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-1">About Sound Effects</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Sound effects provide audio feedback for your interactions with NALI. 
                  They help create a more engaging experience as you complete milestones, 
                  earn achievements, and navigate through your personal growth journey.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Navigation */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-gray-800 mb-3">Quick Navigation</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  playSound.click();
                  setLocation('/settings');
                }}
                className="bg-white border-gray-200"
              >
                All Settings
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  playSound.click();
                  setLocation('/dashboard');
                }}
                className="bg-white border-gray-200"
              >
                Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}