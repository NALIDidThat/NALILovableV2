import { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { soundManager, playSound } from '@/lib/sounds';

export default function SoundSettings() {
  const [isEnabled, setIsEnabled] = useState(soundManager.isAudioEnabled());
  const [volume, setVolume] = useState(soundManager.getVolume() * 100);

  useEffect(() => {
    soundManager.setEnabled(isEnabled);
  }, [isEnabled]);

  useEffect(() => {
    soundManager.setVolume(volume / 100);
  }, [volume]);

  const handleTestSound = async () => {
    await playSound.success();
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          {isEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <span>Sound Settings</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable/Disable Sounds */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Sound Effects</p>
            <p className="text-sm text-gray-600">Enable audio feedback for interactions</p>
          </div>
          <Switch
            checked={isEnabled}
            onCheckedChange={setIsEnabled}
          />
        </div>

        {/* Volume Control */}
        {isEnabled && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">Volume</span>
              <span className="text-sm text-gray-600">{volume}%</span>
            </div>
            <Slider
              value={[volume]}
              onValueChange={(value) => setVolume(value[0])}
              max={100}
              min={0}
              step={10}
              className="w-full"
            />
          </div>
        )}

        {/* Test Sound Button */}
        {isEnabled && (
          <Button
            onClick={handleTestSound}
            variant="outline"
            className="w-full"
          >
            Test Sound
          </Button>
        )}

        {/* Sound Preview Grid */}
        {isEnabled && (
          <div className="space-y-2">
            <p className="font-medium text-sm">Preview Sounds</p>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" onClick={playSound.click}>
                Click
              </Button>
              <Button size="sm" variant="outline" onClick={playSound.success}>
                Success
              </Button>
              <Button size="sm" variant="outline" onClick={playSound.error}>
                Error
              </Button>
              <Button size="sm" variant="outline" onClick={playSound.notification}>
                Notify
              </Button>
              <Button size="sm" variant="outline" onClick={playSound.milestoneComplete}>
                Milestone
              </Button>
              <Button size="sm" variant="outline" onClick={playSound.levelUp}>
                Level Up
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}