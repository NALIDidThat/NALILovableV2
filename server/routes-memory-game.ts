import { Express, Request, Response } from 'express';
import { storage } from './storage';

interface MemoryGameScore {
  id: string;
  userId: string;
  playerName: string;
  level: number;
  xp: number;
  moves: number;
  timestamp: string;
}

// In-memory storage for memory game scores (for MVP)
// In production, you'd want a proper database table
let memoryGameScores: MemoryGameScore[] = [];

export function registerMemoryGameRoutes(app: Express) {
  
  // Submit memory game score
  app.post('/api/memory-game/submit-score', async (req: Request, res: Response) => {
    try {
      const { userId, playerName, level, xp, moves } = req.body;

      if (!playerName || !level || !xp || moves === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const score: MemoryGameScore = {
        id: Date.now().toString(),
        userId: userId || 'anonymous',
        playerName,
        level,
        xp,
        moves,
        timestamp: new Date().toISOString()
      };

      memoryGameScores.push(score);

      // Award XP to user account if connected
      if (userId) {
        try {
          await storage.awardXP(userId, xp, `Memory Game - Level ${level}`);
        } catch (error) {
          console.log('Could not award XP to user account:', error);
        }
      }

      res.json({ 
        success: true, 
        score,
        message: 'Score submitted successfully'
      });
    } catch (error) {
      console.error('Submit memory game score error:', error);
      res.status(500).json({ error: 'Failed to submit score' });
    }
  });

  // Get memory game leaderboard
  app.get('/api/memory-game/leaderboard', async (req: Request, res: Response) => {
    try {
      const { period = 'allTime', limit = 10 } = req.query;
      
      let filteredScores = [...memoryGameScores];
      
      // Filter by time period
      if (period === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        filteredScores = filteredScores.filter(score => 
          new Date(score.timestamp) >= today
        );
      } else if (period === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filteredScores = filteredScores.filter(score => 
          new Date(score.timestamp) >= weekAgo
        );
      }

      // Sort by XP (primary), then by level (secondary), then by moves (fewer is better)
      filteredScores.sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        if (b.level !== a.level) return b.level - a.level;
        return a.moves - b.moves;
      });

      // Get top scores and remove duplicates (keep best score per player)
      const uniqueScores = [];
      const seenPlayers = new Set();
      
      for (const score of filteredScores) {
        if (!seenPlayers.has(score.playerName)) {
          uniqueScores.push(score);
          seenPlayers.add(score.playerName);
        }
      }

      const topScores = uniqueScores.slice(0, parseInt(limit as string));

      res.json(topScores);
    } catch (error) {
      console.error('Get memory game leaderboard error:', error);
      res.status(500).json({ error: 'Failed to get leaderboard' });
    }
  });

  // Get player's best score
  app.get('/api/memory-game/player-best/:playerName', async (req: Request, res: Response) => {
    try {
      const { playerName } = req.params;
      
      const playerScores = memoryGameScores
        .filter(score => score.playerName === playerName)
        .sort((a, b) => {
          if (b.xp !== a.xp) return b.xp - a.xp;
          if (b.level !== a.level) return b.level - a.level;
          return a.moves - b.moves;
        });

      const bestScore = playerScores[0] || null;

      res.json({
        bestScore,
        totalGames: playerScores.length,
        averageLevel: playerScores.length > 0 
          ? Math.round(playerScores.reduce((sum, s) => sum + s.level, 0) / playerScores.length)
          : 0
      });
    } catch (error) {
      console.error('Get player best score error:', error);
      res.status(500).json({ error: 'Failed to get player score' });
    }
  });

  // Get memory game statistics
  app.get('/api/memory-game/stats', async (req: Request, res: Response) => {
    try {
      const totalGames = memoryGameScores.length;
      const totalPlayers = new Set(memoryGameScores.map(s => s.playerName)).size;
      const averageLevel = totalGames > 0 
        ? Math.round(memoryGameScores.reduce((sum, s) => sum + s.level, 0) / totalGames)
        : 0;
      const highestLevel = totalGames > 0 
        ? Math.max(...memoryGameScores.map(s => s.level))
        : 0;
      const totalXpAwarded = memoryGameScores.reduce((sum, s) => sum + s.xp, 0);

      res.json({
        totalGames,
        totalPlayers,
        averageLevel,
        highestLevel,
        totalXpAwarded
      });
    } catch (error) {
      console.error('Get memory game stats error:', error);
      res.status(500).json({ error: 'Failed to get statistics' });
    }
  });
}