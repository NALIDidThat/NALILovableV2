import { useState, useEffect, useCallback } from 'react';
import { soundManager, playSound } from '@/lib/sounds';

export function useSound() {
  const [isEnabled, setIsEnabled] = useState(soundManager.isAudioEnabled());
  const [volume, setVolume] = useState(soundManager.getVolume());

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
      setVolume(vol);
      soundManager.setVolume(vol);
    }
  }, []);

  const toggleSound = useCallback(() => {
    const newEnabled = !isEnabled;
    setIsEnabled(newEnabled);
    soundManager.setEnabled(newEnabled);
    localStorage.setItem('soundEnabled', newEnabled.toString());
  }, [isEnabled]);

  const updateVolume = useCallback((newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolume(clampedVolume);
    soundManager.setVolume(clampedVolume);
    localStorage.setItem('soundVolume', clampedVolume.toString());
  }, []);

  const play = useCallback((soundType: keyof typeof playSound) => {
    if (isEnabled) {
      playSound[soundType]();
    }
  }, [isEnabled]);

  return {
    isEnabled,
    volume,
    toggleSound,
    updateVolume,
    play
  };
}