import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Star, Trophy, Zap, RotateCcw, Share2, User, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface GameState {
  level: number;
  blocks: number[];
  correctSequence: number[];
  playerSequence: number[];
  gameStatus: 'waiting' | 'playing' | 'gameOver' | 'showSequence';
  currentXP: number;
  totalMoves: number;
  showBlocks: boolean;
}

interface LeaderboardEntry {
  id: string;
  playerName: string;
  level: number;
  xp: number;
  moves: number;
  timestamp: string;
}

interface Player {
  name: string;
  connected: boolean;
}

// Space-themed card colors based on card value
const getSpaceCardColor = (value: number) => {
  const spaceColors = [
    'bg-gradient-to-br from-purple-600 via-indigo-700 to-blue-800 shadow-[0_0_15px_rgba(79,70,229,0.4)]', // Deep space purple
    'bg-gradient-to-br from-blue-600 via-cyan-700 to-teal-800 shadow-[0_0_15px_rgba(6,182,212,0.4)]', // Nebula blue
    'bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-800 shadow-[0_0_15px_rgba(168,85,247,0.4)]', // Galaxy purple
    'bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800 shadow-[0_0_15px_rgba(16,185,129,0.4)]', // Aurora green
    'bg-gradient-to-br from-orange-600 via-red-700 to-pink-800 shadow-[0_0_15px_rgba(251,146,60,0.4)]', // Solar flare
    'bg-gradient-to-br from-violet-600 via-fuchsia-700 to-pink-800 shadow-[0_0_15px_rgba(139,92,246,0.4)]', // Cosmic magenta
    'bg-gradient-to-br from-slate-600 via-gray-700 to-zinc-800 shadow-[0_0_15px_rgba(71,85,105,0.4)]', // Asteroid gray
    'bg-gradient-to-br from-amber-600 via-yellow-700 to-orange-800 shadow-[0_0_15px_rgba(245,158,11,0.4)]', // Stellar gold
    'bg-gradient-to-br from-rose-600 via-pink-700 to-fuchsia-800 shadow-[0_0_15px_rgba(244,63,94,0.4)]', // Cosmic rose
    'bg-gradient-to-br from-lime-600 via-green-700 to-emerald-800 shadow-[0_0_15px_rgba(132,204,22,0.4)]', // Alien green
  ];
  
  return spaceColors[value % spaceColors.length];
};

export default function MemoryGame() {
  const [, setLocation] = useLocation();
  const [gameState, setGameState] = useState<GameState>({
    level: 1,
    blocks: [],
    correctSequence: [],
    playerSequence: [],
    gameStatus: 'waiting',
    currentXP: 0,
    totalMoves: 0,
    showBlocks: false
  });
  
  const [player, setPlayer] = useState<Player>({ name: '', connected: false });
  const [gameScreen, setGameScreen] = useState<'welcome' | 'setup' | 'instructions' | 'game' | 'gameOver' | 'leaderboard'>('welcome');
  const [selectedTempo, setSelectedTempo] = useState<'today' | 'week' | 'allTime'>('allTime');
  const [confetti, setConfetti] = useState<Array<{id: number, x: number, y: number}>>([]);

  const userId = localStorage.getItem('nali_user_id');

  // Get user data for connected player experience
  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  // Submit score mutation
  const submitScoreMutation = useMutation({
    mutationFn: async (scoreData: { level: number, xp: number, moves: number }) => {
      try {
        const response = await fetch('/api/memory-game/submit-score', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId,
            playerName: player.name || userData?.firstName || userData?.nickname || 'Anonymous',
            ...scoreData
          })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error('Score submission error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/memory-game/leaderboard'] });
    },
    onError: (error) => {
      console.error('Failed to submit score:', error);
    }
  });

  // Get leaderboard data
  const { data: leaderboardData, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['/api/memory-game/leaderboard', selectedTempo],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/memory-game/leaderboard?period=${selectedTempo}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('Leaderboard fetch error:', error);
        return []; // Return empty array as fallback
      }
    }
  });

  // Initialize game
  const initializeGame = useCallback((level: number = 1) => {
    const blockCount = 5 + level; // Start with 6 blocks (5 + 1)
    const sequence = Array.from({ length: blockCount }, (_, i) => i);
    
    // Shuffle the sequence for block positions but keep correct order 0,1,2...
    const blocks = [...sequence].sort(() => Math.random() - 0.5);
    
    setGameState(prev => ({
      ...prev,
      level,
      blocks,
      correctSequence: sequence,
      playerSequence: [],
      gameStatus: 'showSequence',
      showBlocks: true
    }));

    // Show sequence for 5 seconds, then hide
    const timer = setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        gameStatus: 'playing',
        showBlocks: false
      }));
    }, 5000);

    // Cleanup function
    return () => clearTimeout(timer);
  }, []);

  // Start new game
  const startNewGame = () => {
    setGameState({
      level: 1,
      blocks: [],
      correctSequence: [],
      playerSequence: [],
      gameStatus: 'waiting',
      currentXP: 0,
      totalMoves: 0,
      showBlocks: false
    });
    setGameScreen('game');
    setTimeout(() => {
      initializeGame(1);
    }, 100);
  };

  // Handle block click
  const handleBlockClick = (blockIndex: number) => {
    if (gameState.gameStatus !== 'playing') return;
    
    triggerHapticFeedback('light');
    
    const clickedValue = gameState.blocks[blockIndex];
    const expectedValue = gameState.playerSequence.length;
    
    setGameState(prev => ({
      ...prev,
      playerSequence: [...prev.playerSequence, clickedValue],
      totalMoves: prev.totalMoves + 1
    }));

    if (clickedValue === expectedValue) {
      // Correct click
      if (gameState.playerSequence.length + 1 === gameState.blocks.length) {
        // Round complete!
        const roundXP = 5;
        const bonusXP = gameState.level % 10 === 0 ? 25 : gameState.level % 25 === 0 ? 50 : 0;
        const totalXP = roundXP + bonusXP;
        
        setGameState(prev => ({
          ...prev,
          level: prev.level + 1,
          currentXP: prev.currentXP + totalXP,
          gameStatus: 'waiting'
        }));

        // Show celebration
        if (bonusXP > 0) {
          triggerCelebration();
        }

        // Start next level after brief delay
        setTimeout(() => {
          initializeGame(gameState.level + 1);
        }, 1500);
      }
    } else {
      // Wrong click - game over
      setGameState(prev => ({
        ...prev,
        gameStatus: 'gameOver'
      }));
      
      // Submit score
      try {
        submitScoreMutation.mutate({
          level: gameState.level,
          xp: gameState.currentXP,
          moves: gameState.totalMoves
        });
      } catch (error) {
        console.error('Error submitting score:', error);
      }
      
      setGameScreen('gameOver');
    }
  };

  // Trigger celebration animation
  const triggerCelebration = () => {
    const newConfetti = Array.from({ length: 15 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight
    }));
    setConfetti(newConfetti);
    
    setTimeout(() => setConfetti([]), 3000);
  };

  // Setup player
  const setupPlayer = () => {
    if (userId && userData) {
      setPlayer({
        name: userData.firstName || userData.nickname || 'NALI Player',
        connected: true
      });
    }
    setGameScreen('instructions');
  };

  // Render welcome screen
  const renderWelcomeScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated stars background */}
      <div className="absolute inset-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
        {/* Header */}
        <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="text-white hover:bg-white/10 text-sm sm:text-base"
          >
            <ArrowLeft size={16} className="mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </div>

        {/* Main content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center w-full max-w-xs sm:max-w-md mx-auto px-2"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur-xl opacity-50" />
            <div className="relative w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
              <Brain size={28} className="text-white sm:w-8 sm:h-8" />
            </div>
          </motion.div>

          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2 leading-tight">
            NALI XP Memory Launch
          </h1>
          <p className="text-purple-200 mb-6 sm:mb-8 text-base sm:text-lg px-4 sm:px-0">
            🌌 Climb the cosmos with every correct guess!
          </p>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6 sm:mb-8">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 text-white">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-pink-400">5XP</div>
                  <div className="text-xs sm:text-sm text-purple-200">Per Round</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-400">+25XP</div>
                  <div className="text-xs sm:text-sm text-purple-200">Streak Bonus</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              onClick={() => setGameScreen('setup')}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-6 sm:px-8 py-3 text-base sm:text-lg font-semibold rounded-2xl shadow-lg w-full sm:w-auto"
            >
              <Zap className="mr-2" size={18} />
              Play Now
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6"
          >
            <Button 
              variant="ghost"
              onClick={() => setGameScreen('leaderboard')}
              className="text-purple-200 hover:text-white hover:bg-white/10"
            >
              <Trophy className="mr-2" size={16} />
              View Leaderboard
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );

  // Render player setup screen
  const renderSetupScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 sm:p-6 flex items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              delay: i * 0.8,
            }}
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + i * 8}%`,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 200, 
          damping: 20,
          duration: 0.8 
        }}
        className="w-full max-w-sm sm:max-w-md relative z-10"
      >
        <Card className="bg-white/10 backdrop-blur-xl border-white/30 shadow-2xl">
          <CardHeader className="text-center pb-6">
            <motion.div
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 1, -1, 0]
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-3xl sm:text-4xl mb-2 sm:mb-3"
            >
              🚀
            </motion.div>
            <CardTitle className="text-white text-xl sm:text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              Ready for Launch?
            </CardTitle>
            <p className="text-purple-200 text-xs sm:text-sm mt-2">Prepare for your cosmic memory journey</p>
          </CardHeader>
          <CardContent className="space-y-6 sm:space-y-8">
            {userId && userData ? (
              <motion.div 
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div 
                  className="w-20 h-20 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center relative overflow-hidden"
                  whileHover={{ scale: 1.1 }}
                  animate={{ 
                    boxShadow: [
                      '0 0 20px rgba(236, 72, 153, 0.3)',
                      '0 0 30px rgba(168, 85, 247, 0.4)',
                      '0 0 20px rgba(236, 72, 153, 0.3)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <User size={28} className="text-white relative z-10" />
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{ x: [-100, 100] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                  />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <h3 className="text-white font-bold text-base sm:text-lg mb-1">Welcome back, Space Explorer!</h3>
                  <p className="text-purple-200 font-medium text-sm sm:text-base">
                    {userData.firstName || userData.nickname || 'NALI Player'}
                  </p>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7, type: "spring" }}
                  >
                    <Badge className="mt-3 bg-green-500/20 text-green-300 border-green-500/50 px-3 py-1">
                      <Zap size={12} className="mr-1" />
                      Account Connected
                    </Badge>
                  </motion.div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div 
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  className="w-16 h-16 bg-gradient-to-r from-gray-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <User size={24} className="text-white" />
                </motion.div>
                
                <div className="bg-white/5 rounded-xl p-3 sm:p-4 mb-4 border border-white/10">
                  <p className="text-purple-200 mb-2 sm:mb-3 text-xs sm:text-sm leading-relaxed">
                    Connect your NALI account for persistent XP tracking and leaderboard participation!
                  </p>
                  <p className="text-purple-300 text-xs">
                    Or continue as guest for casual play
                  </p>
                </div>
                
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/auth')}
                    className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/40 transition-all duration-200"
                  >
                    <Zap className="mr-2" size={16} />
                    Connect NALI Account
                  </Button>
                </motion.div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                onClick={setupPlayer}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold py-2.5 sm:py-3 text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-200 relative overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: [-100, 100] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
                <Brain className="mr-2" size={18} />
                <span className="relative z-10">Launch Memory Mission</span>
              </Button>
            </motion.div>

            {/* XP Preview */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-2.5 sm:p-3 border border-purple-500/20"
            >
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-purple-200">Starting XP:</span>
                <span className="text-pink-400 font-semibold">0 XP</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm mt-1">
                <span className="text-purple-200">Per Round:</span>
                <span className="text-green-400 font-semibold">+5 XP</span>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );

  // Render instructions screen
  const renderInstructionsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 sm:p-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm sm:max-w-lg"
      >
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="text-center">
            <CardTitle className="text-white text-lg sm:text-xl">How to Play</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-3 sm:space-y-4 text-purple-100">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">1</div>
                <p className="text-xs sm:text-sm">Watch the sequence of numbers briefly displayed</p>
              </div>
              <div className="flex items-start space-x-2 sm:space-x-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">2</div>
                <p className="text-xs sm:text-sm">Tap blocks in ascending order (0 → 1 → 2...)</p>
              </div>
              <div className="flex items-start space-x-2 sm:space-x-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">3</div>
                <p className="text-xs sm:text-sm">Each correct round adds a new block and gives +5XP</p>
              </div>
              <div className="flex items-start space-x-2 sm:space-x-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">4</div>
                <p className="text-xs sm:text-sm">Get bonus XP at milestone levels!</p>
              </div>
            </div>

            {/* Demo animation */}
            <div className="bg-white/5 rounded-xl p-3 sm:p-4">
              <p className="text-purple-200 text-xs sm:text-sm mb-2 sm:mb-3 text-center">Example sequence:</p>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 max-w-24 sm:max-w-32 mx-auto">
                {[0, 1, 2].map((num, index) => (
                  <motion.div
                    key={num}
                    className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-xs sm:text-sm font-bold"
                    animate={{
                      scale: [1, 1.2, 1],
                      boxShadow: ['0 0 0px rgba(236, 72, 153, 0)', '0 0 20px rgba(236, 72, 153, 0.5)', '0 0 0px rgba(236, 72, 153, 0)']
                    }}
                    transition={{
                      duration: 0.8,
                      delay: index * 0.3,
                      repeat: Infinity,
                      repeatDelay: 2
                    }}
                  >
                    {num}
                  </motion.div>
                ))}
              </div>
            </div>

            <Button 
              onClick={() => startNewGame()}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-sm sm:text-base py-2.5 sm:py-3"
            >
              Start Playing!
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );

  // Render game screen
  const renderGameScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Confetti */}
      <AnimatePresence>
        {confetti.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute text-2xl"
            style={{ left: particle.x, top: particle.y }}
            initial={{ opacity: 1, scale: 0 }}
            animate={{ 
              opacity: 0, 
              scale: 1,
              y: particle.y + 100,
              rotate: 360
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3 }}
          >
            🌟
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Header */}
      <div className="flex justify-between items-center p-3 sm:p-4">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setGameScreen('welcome')}
          className="text-white hover:bg-white/10 text-xs sm:text-sm"
        >
          <ArrowLeft size={16} className="mr-1 sm:mr-2" />
          <span className="hidden sm:inline">Menu</span>
        </Button>
        
        <div className="flex items-center space-x-2 sm:space-x-4 text-white">
          <div className="text-center">
            <div className="text-xs sm:text-sm text-purple-200">Level</div>
            <div className="text-base sm:text-xl font-bold">{gameState.level}</div>
          </div>
          <div className="text-center">
            <div className="text-xs sm:text-sm text-purple-200">XP</div>
            <div className="text-base sm:text-xl font-bold text-pink-400">{gameState.currentXP}</div>
          </div>
          <div className="text-center">
            <div className="text-xs sm:text-sm text-purple-200">Moves</div>
            <div className="text-base sm:text-xl font-bold">{gameState.totalMoves}</div>
          </div>
        </div>
      </div>

      {/* Game area */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xs sm:max-w-sm">
          {gameState.gameStatus === 'showSequence' && (
            <div className="text-center mb-4 sm:mb-6">
              <p className="text-white text-base sm:text-lg mb-2">Memorize the sequence!</p>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-pink-400 font-semibold text-sm sm:text-base"
              >
                Level {gameState.level}
              </motion.div>
            </div>
          )}

          {gameState.gameStatus === 'playing' && (
            <div className="text-center mb-4 sm:mb-6">
              <p className="text-white text-base sm:text-lg">Tap in order: 0 → 1 → 2...</p>
              <p className="text-purple-200 text-xs sm:text-sm">Next: {gameState.playerSequence.length}</p>
            </div>
          )}

          {/* Game grid */}
          <div 
            className="grid gap-2 sm:gap-3 mx-auto"
            style={{
              gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(gameState.blocks.length))}, 1fr)`,
              maxWidth: '280px'
            }}
          >
            <AnimatePresence>
              {gameState.blocks.map((value, index) => (
                <motion.button
                  key={`${gameState.level}-${index}`}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 200
                  }}
                  onClick={() => handleBlockClick(index)}
                  disabled={gameState.gameStatus !== 'playing'}
                  className={`
                    aspect-square rounded-xl text-white font-bold text-base sm:text-lg relative overflow-hidden
                    ${gameState.gameStatus === 'playing' 
                      ? getSpaceCardColor(value) + ' hover:scale-110 hover:shadow-2xl active:scale-95' 
                      : 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_20px_rgba(147,51,234,0.5)]'
                    }
                    transition-all duration-300 shadow-lg border border-white/20
                  `}
                  style={{ minHeight: '50px' }}
                >
                  {/* Show number during sequence or if already clicked correctly */}
                  <AnimatePresence>
                    {(gameState.showBlocks || gameState.playerSequence.includes(value)) && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        {value}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  
                  {/* Particle effect for correct clicks */}
                  {gameState.playerSequence.includes(value) && (
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.5, 0] }}
                      transition={{ duration: 0.6 }}
                    >
                      <div className="absolute inset-0 bg-green-400 rounded-xl opacity-30" />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );

  // Render game over screen
  const renderGameOverScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 sm:p-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm sm:max-w-md text-center"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.5 }}
          className="text-4xl sm:text-6xl mb-3 sm:mb-4"
        >
          🌌
        </motion.div>
        
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Mission Failed!</h2>
        <p className="text-purple-200 mb-4 sm:mb-6 text-sm sm:text-base">
          You reached Level {gameState.level} and earned {gameState.currentXP} XP
        </p>

        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-4 sm:mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-3 gap-3 sm:gap-4 text-center text-white">
              <div>
                <div className="text-lg sm:text-2xl font-bold text-pink-400">{gameState.level}</div>
                <div className="text-xs sm:text-sm text-purple-200">Level</div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-bold text-purple-400">{gameState.currentXP}</div>
                <div className="text-xs sm:text-sm text-purple-200">XP Earned</div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-bold text-blue-400">{gameState.totalMoves}</div>
                <div className="text-xs sm:text-sm text-purple-200">Total Moves</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2.5 sm:space-y-3">
          <Button 
            onClick={startNewGame}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-sm sm:text-base py-2.5 sm:py-3"
          >
            <RotateCcw className="mr-2" size={14} />
            Play Again
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => setGameScreen('leaderboard')}
            className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20 text-sm sm:text-base py-2.5 sm:py-3"
          >
            <Trophy className="mr-2" size={14} />
            View Leaderboard
          </Button>
          
          <Button 
            variant="ghost"
            onClick={() => setGameScreen('welcome')}
            className="w-full text-purple-200 hover:text-white hover:bg-white/10 text-sm sm:text-base py-2 sm:py-3"
          >
            Back to Menu
          </Button>
        </div>
      </motion.div>
    </div>
  );

  // Render leaderboard screen
  const renderLeaderboardScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 sm:p-6">
      <div className="max-w-sm sm:max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setGameScreen('welcome')}
            className="text-white hover:bg-white/10 text-xs sm:text-sm"
          >
            <ArrowLeft size={16} className="mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <h1 className="text-lg sm:text-2xl font-bold text-white">Leaderboard</h1>
          <div className="w-12 sm:w-16" /> {/* Spacer */}
        </div>

        {/* Time filter */}
        <div className="flex rounded-xl bg-white/10 backdrop-blur-sm p-1 mb-4 sm:mb-6">
          {[
            { key: 'today', label: 'Today' },
            { key: 'week', label: 'This Week' },
            { key: 'allTime', label: 'All Time' }
          ].map((period) => (
            <button
              key={period.key}
              onClick={() => setSelectedTempo(period.key as any)}
              className={`flex-1 py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                selectedTempo === period.key
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>

        {/* Leaderboard */}
        <div className="space-y-2 sm:space-y-3">
          {leaderboardLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 animate-pulse">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="w-20 sm:w-24 h-3 sm:h-4 bg-white/20 rounded mb-1" />
                    <div className="w-12 sm:w-16 h-2 sm:h-3 bg-white/20 rounded" />
                  </div>
                  <div className="w-10 sm:w-12 h-3 sm:h-4 bg-white/20 rounded flex-shrink-0" />
                </div>
              </div>
            ))
          ) : leaderboardData && leaderboardData.length > 0 ? (
            leaderboardData.slice(0, 10).map((entry: LeaderboardEntry, index: number) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 ${
                  index < 3 ? 'ring-2 ring-yellow-400/50' : ''
                }`}
              >
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0 ${
                    index === 0 ? 'bg-yellow-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-amber-600 text-white' :
                    'bg-white/20 text-purple-200'
                  }`}>
                    {index < 3 ? ['👑', '🥈', '🥉'][index] : index + 1}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold text-sm sm:text-base truncate">
                      {entry.playerName}
                    </div>
                    <div className="text-purple-200 text-xs sm:text-sm">
                      Level {entry.level} • {entry.moves} moves
                    </div>
                  </div>
                  
                  <div className="text-right flex-shrink-0">
                    <div className="text-pink-400 font-bold text-sm sm:text-base">{entry.xp} XP</div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 sm:py-12">
              <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">🌌</div>
              <p className="text-purple-200 text-sm sm:text-base">No scores yet!</p>
              <p className="text-purple-300 text-xs sm:text-sm">Be the first to reach the stars.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Initialize first game when component mounts
  useEffect(() => {
    if (gameScreen === 'game' && gameState.gameStatus === 'waiting' && gameState.level === 1) {
      const cleanup = initializeGame(1);
      return cleanup;
    }
  }, [gameScreen, initializeGame]);

  // Render current screen
  switch (gameScreen) {
    case 'welcome':
      return renderWelcomeScreen();
    case 'setup':
      return renderSetupScreen();
    case 'instructions':
      return renderInstructionsScreen();
    case 'game':
      return renderGameScreen();
    case 'gameOver':
      return renderGameOverScreen();
    case 'leaderboard':
      return renderLeaderboardScreen();
    default:
      return renderWelcomeScreen();
  }
}