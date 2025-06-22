// Sound effects system for micro-interactions
export class SoundManager {
  private audioContext: AudioContext | null = null;
  private isEnabled = true;
  private volume = 0.3;

  constructor() {
    // Initialize audio context on first user interaction
    this.initializeAudioContext();
  }

  private initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  }

  private async resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  // Create different types of sound effects using Web Audio API
  private createTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = this.volume) {
    if (!this.audioContext || !this.isEnabled) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    oscillator.type = type;

    // Volume envelope for smooth sound
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  private createChord(frequencies: number[], duration: number, type: OscillatorType = 'sine') {
    frequencies.forEach(freq => {
      this.createTone(freq, duration, type, this.volume * 0.6);
    });
  }

  // Sound effect methods for different interactions
  async playClick() {
    await this.resumeAudioContext();
    this.createTone(800, 0.1, 'square', 0.2);
  }

  async playSuccess() {
    await this.resumeAudioContext();
    // Happy chord progression
    setTimeout(() => this.createTone(523, 0.15), 0);   // C5
    setTimeout(() => this.createTone(659, 0.15), 50);  // E5
    setTimeout(() => this.createTone(784, 0.2), 100);  // G5
  }

  async playError() {
    await this.resumeAudioContext();
    // Descending error sound
    this.createTone(400, 0.2, 'sawtooth', 0.3);
    setTimeout(() => this.createTone(300, 0.3, 'sawtooth', 0.3), 100);
  }

  async playNotification() {
    await this.resumeAudioContext();
    // Gentle notification chime
    this.createTone(800, 0.2);
    setTimeout(() => this.createTone(1000, 0.3), 150);
  }

  async playHover() {
    await this.resumeAudioContext();
    this.createTone(600, 0.05, 'sine', 0.1);
  }

  async playSwipe() {
    await this.resumeAudioContext();
    // Swoosh effect with frequency sweep
    if (!this.audioContext) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.2);
  }

  async playMilestoneComplete() {
    await this.resumeAudioContext();
    // Celebration sound - ascending melody
    const melody = [523, 659, 784, 1047]; // C5, E5, G5, C6
    melody.forEach((freq, index) => {
      setTimeout(() => {
        this.createTone(freq, 0.3, 'sine', 0.25);
      }, index * 100);
    });
  }

  async playLevelUp() {
    await this.resumeAudioContext();
    // Power-up sound effect
    const frequencies = [262, 330, 392, 523, 659]; // C4 to E5
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.createTone(freq, 0.15, 'square', 0.2);
      }, index * 80);
    });
  }

  async playButtonPress() {
    await this.resumeAudioContext();
    // Quick button feedback
    this.createTone(1000, 0.08, 'square', 0.15);
  }

  async playPageTransition() {
    await this.resumeAudioContext();
    // Smooth transition sound
    this.createTone(400, 0.3, 'sine', 0.1);
    setTimeout(() => this.createTone(500, 0.2, 'sine', 0.1), 100);
  }

  async playAchievementUnlock() {
    await this.resumeAudioContext();
    // Triumphant achievement sound
    const chord1 = [523, 659, 784]; // C major
    const chord2 = [587, 740, 880]; // D major
    
    this.createChord(chord1, 0.4);
    setTimeout(() => this.createChord(chord2, 0.5), 200);
  }

  async playCoinsEarned() {
    await this.resumeAudioContext();
    // Coin pickup sound
    this.createTone(1319, 0.1, 'square', 0.2); // E6
    setTimeout(() => this.createTone(1760, 0.15, 'square', 0.2), 80); // A6
  }

  async playStreakBonus() {
    await this.resumeAudioContext();
    // Streak bonus - rapid ascending tones
    const frequencies = [523, 587, 659, 740, 831, 932, 1047];
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.createTone(freq, 0.1, 'sine', 0.15);
      }, index * 40);
    });
  }

  async playOnboardingProgress() {
    await this.resumeAudioContext();
    // NALI personal growth sound - inspiring, gentle upward progression
    // Based on achievement and progress motifs
    const baseFreq = 220; // A3 - warmer, more grounded feeling
    
    // Create a motivational ascending chord progression
    const progression = [
      // First chord - foundation (Am)
      { freq: baseFreq, delay: 0, duration: 0.4, volume: 0.08 },      // A3
      { freq: baseFreq * 1.2, delay: 50, duration: 0.4, volume: 0.06 }, // C4
      { freq: baseFreq * 1.5, delay: 100, duration: 0.4, volume: 0.05 }, // E4
      
      // Second chord - growth (F)
      { freq: baseFreq * 1.33, delay: 300, duration: 0.4, volume: 0.09 }, // F4
      { freq: baseFreq * 1.6, delay: 350, duration: 0.4, volume: 0.07 },  // A4
      { freq: baseFreq * 2, delay: 400, duration: 0.4, volume: 0.06 },    // C5
      
      // Final chord - achievement (G)
      { freq: baseFreq * 1.5, delay: 600, duration: 0.6, volume: 0.1 },   // G4
      { freq: baseFreq * 1.87, delay: 650, duration: 0.6, volume: 0.08 }, // B4
      { freq: baseFreq * 2.25, delay: 700, duration: 0.6, volume: 0.07 }, // D5
    ];

    progression.forEach(({ freq, delay, duration, volume }) => {
      setTimeout(() => {
        this.createTone(freq, duration, 'sine', volume);
        // Add subtle bell-like overtone for warmth
        this.createTone(freq * 2.5, duration * 0.3, 'triangle', volume * 0.2);
      }, delay);
    });

    // Add a gentle sparkle effect for the "progress achieved" feeling
    setTimeout(() => {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          this.createTone(baseFreq * 3 + (i * 50), 0.15, 'sine', 0.04);
        }, i * 80);
      }
    }, 900);
  }

  // Utility methods
  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  getVolume() {
    return this.volume;
  }

  isAudioEnabled() {
    return this.isEnabled;
  }
}

// Global sound manager instance
export const soundManager = new SoundManager();

// Helper functions for common use cases
export const playSound = {
  click: () => soundManager.playClick(),
  success: () => soundManager.playSuccess(),
  error: () => soundManager.playError(),
  notification: () => soundManager.playNotification(),
  hover: () => soundManager.playHover(),
  swipe: () => soundManager.playSwipe(),
  onboardingProgress: () => soundManager.playOnboardingProgress(),
  milestoneComplete: () => soundManager.playMilestoneComplete(),
  levelUp: () => soundManager.playLevelUp(),
  buttonPress: () => soundManager.playButtonPress(),
  pageTransition: () => soundManager.playPageTransition(),
  achievementUnlock: () => soundManager.playAchievementUnlock(),
  coinsEarned: () => soundManager.playCoinsEarned(),
  streakBonus: () => soundManager.playStreakBonus(),
};