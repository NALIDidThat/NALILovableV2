import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle, Clock, Target, Trophy, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface TimelineEntry {
  id: string;
  date: string;
  type: 'milestone' | 'achievement' | 'activity' | 'goal';
  title: string;
  description: string;
  points?: number;
  status: 'completed' | 'in-progress' | 'upcoming';
  category?: string;
}

interface TimelineProps {
  entries: TimelineEntry[];
  userXP: number;
  userLevel: number;
}

const typeIcons = {
  milestone: Target,
  achievement: Trophy,
  activity: Zap,
  goal: CheckCircle,
};

const typeColors = {
  milestone: 'from-blue-500 to-blue-600',
  achievement: 'from-yellow-500 to-orange-500',
  activity: 'from-green-500 to-emerald-600',
  goal: 'from-purple-500 to-indigo-600',
};

const statusColors = {
  completed: 'bg-green-100 text-green-800 border-green-200',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
  upcoming: 'bg-gray-100 text-gray-600 border-gray-200',
};

export default function Timeline({ entries, userXP, userLevel }: TimelineProps) {
  const [selectedTab, setSelectedTab] = useState<'all' | 'completed' | 'achievements'>('all');
  
  const filteredEntries = entries.filter(entry => {
    switch (selectedTab) {
      case 'completed':
        return entry.status === 'completed';
      case 'achievements':
        return entry.type === 'achievement' && entry.status === 'completed';
      default:
        return true;
    }
  });

  const groupedEntries = filteredEntries.reduce((groups, entry) => {
    const year = new Date(entry.date).getFullYear();
    if (!groups[year]) groups[year] = [];
    groups[year].push(entry);
    return groups;
  }, {} as Record<number, TimelineEntry[]>);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate().toString().padStart(2, '0'),
      month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      year: date.getFullYear(),
    };
  };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'completed', label: 'Completed' },
    { id: 'achievements', label: 'Achievements' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Total XP</p>
                <p className="text-2xl font-bold">{userXP}</p>
              </div>
              <Trophy className="w-8 h-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm">Current Level</p>
                <p className="text-2xl font-bold">{userLevel}</p>
              </div>
              <Target className="w-8 h-8 text-yellow-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map(tab => (
          <Button
            key={tab.id}
            variant={selectedTab === tab.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTab(tab.id as any)}
            className={`flex-1 ${
              selectedTab === tab.id 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        <AnimatePresence mode="wait">
          {Object.entries(groupedEntries)
            .sort(([a], [b]) => parseInt(b) - parseInt(a))
            .map(([year, yearEntries]) => (
              <motion.div
                key={year}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-semibold text-gray-800 sticky top-0 bg-gray-50 py-2 z-10">
                  {year}
                </h3>
                
                <div className="space-y-4 relative">
                  {/* Timeline Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                  
                  {yearEntries
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((entry, index) => {
                      const Icon = typeIcons[entry.type];
                      const date = formatDate(entry.date);
                      
                      return (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex space-x-4 relative"
                        >
                          {/* Date Badge */}
                          <div className="flex flex-col items-center min-w-[48px]">
                            <div className="bg-white border-2 border-gray-200 rounded-lg p-2 text-center shadow-sm">
                              <div className="text-xs font-semibold text-gray-600">
                                {date.month}
                              </div>
                              <div className="text-lg font-bold text-gray-900">
                                {date.day}
                              </div>
                            </div>
                          </div>

                          {/* Timeline Icon */}
                          <div className="absolute left-6 transform -translate-x-1/2 mt-4">
                            <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${typeColors[entry.type]} flex items-center justify-center shadow-lg`}>
                              <Icon size={16} className="text-white" />
                            </div>
                          </div>

                          {/* Content Card */}
                          <Card className="flex-1 ml-6 bg-white border border-gray-200 hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-semibold text-gray-900">
                                    {entry.title}
                                  </h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {entry.description}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                  <Badge className={statusColors[entry.status]} variant="outline">
                                    {entry.status.replace('-', ' ')}
                                  </Badge>
                                  {entry.points && (
                                    <div className="flex items-center space-x-1 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                                      <Trophy size={12} />
                                      <span>+{entry.points} XP</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {entry.category && (
                                <div className="flex items-center space-x-2 mt-3">
                                  <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-700">
                                    {entry.category}
                                  </Badge>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                </div>
              </motion.div>
            ))}
        </AnimatePresence>
        
        {filteredEntries.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No entries yet</h3>
            <p className="text-gray-500">
              Start your journey to see your progress timeline here
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}