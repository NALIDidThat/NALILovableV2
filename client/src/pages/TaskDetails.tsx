import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, Circle, MoreHorizontal, Share, Plus, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Task {
  id: number;
  time: string;
  title: string;
  description: string;
  completed: boolean;
  participants?: { name: string; avatar?: string }[];
  attachments?: { type: string; preview: string }[];
}

export default function TaskDetails() {
  const params = useParams<{ goalId?: string }>();
  const goalId = params.goalId;
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('Daily Task');
  
  // Sample task data - in real app, this would come from the API based on goalId
  const tasks: Task[] = [
    {
      id: 1,
      time: '12:00 PM',
      title: 'Prepare for presentations about new features in the product',
      description: '',
      completed: true
    },
    {
      id: 2,
      time: '13:00 PM',
      title: 'Meeting with the product tea to discuss about new features',
      description: 'Participant',
      completed: true,
      participants: [
        { name: 'Alex', avatar: '/avatars/alex.jpg' },
        { name: 'Sarah', avatar: '/avatars/sarah.jpg' },
        { name: 'Mike', avatar: '/avatars/mike.jpg' },
        { name: 'Emma', avatar: '/avatars/emma.jpg' }
      ]
    },
    {
      id: 3,
      time: '15:00 PM',
      title: 'Visits to beautiful architectural buildings',
      description: 'Photo or File',
      completed: false,
      attachments: [
        { type: 'image', preview: '/images/building1.jpg' },
        { type: 'image', preview: '/images/building2.jpg' },
        { type: 'file', preview: '/images/document.jpg' }
      ]
    },
    {
      id: 4,
      time: '17:00 PM',
      title: 'Make a documentation and visit report for the team and office',
      description: '',
      completed: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600">
      <div className="container mx-auto px-4 py-6 max-w-md bg-[#f20789]">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="text-white hover:bg-white/10 p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-white font-semibold text-lg">Task Details</h1>
          <div className="w-8" /> {/* Spacer */}
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6">
          <Button
            variant={activeTab === 'Daily Task' ? 'default' : 'ghost'}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 px-4 py-2 rounded-full text-sm bg-white shadow-lg text-[#f20789]"
            onClick={() => setActiveTab('Daily Task')}
          >
            Daily Task
          </Button>
          <Button
            variant={activeTab === 'Important Dates' ? 'default' : 'ghost'}
            className={`px-4 py-2 rounded-full text-sm ${
              activeTab === 'Important Dates'
                ? 'bg-white text-purple-600 shadow-lg'
                : 'text-white/80 hover:bg-white/10'
            }`}
            onClick={() => setActiveTab('Important Dates')}
          >
            Important Dates
          </Button>
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {tasks.map((task, index) => (
            <div key={task.id} className="relative">
              {/* Timeline line */}
              {index < tasks.length - 1 && (
                <div className="absolute left-4 top-12 w-0.5 h-16 bg-white/30" />
              )}
              
              {/* Timeline dot */}
              <div className="absolute left-2 top-6 w-4 h-4 rounded-full bg-white/30 flex items-center justify-center">
                {task.completed ? (
                  <CheckCircle2 size={12} className="text-white" />
                ) : (
                  <Circle size={8} className="text-white/60" />
                )}
              </div>

              {/* Task Card */}
              <div className="ml-10">
                <Card className={`rounded-2xl border-0 shadow-lg ${
                  task.completed ? 'bg-white/90' : 'bg-white'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Clock size={14} className="text-purple-600" />
                        <span className="text-sm font-medium text-[#f20789]">
                          {task.time}
                        </span>
                      </div>
                      <Button variant="ghost" size="sm" className="p-1 h-6 w-6">
                        <MoreHorizontal size={14} className="text-gray-400" />
                      </Button>
                    </div>

                    <h3 className="font-medium text-gray-900 mb-2 leading-snug">
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                    )}

                    {/* Participants */}
                    {task.participants && (
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="flex -space-x-2">
                          {task.participants.map((participant, idx) => (
                            <Avatar key={idx} className="h-8 w-8 border-2 border-white">
                              <AvatarFallback className="bg-purple-100 text-purple-600 text-xs">
                                {participant.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Attachments */}
                    {task.attachments && (
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {task.attachments.map((attachment, idx) => (
                          <div key={idx} className="aspect-square rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                            <div className="w-6 h-6 bg-white/20 rounded" />
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Bottom Action Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="fixed bottom-6 left-4 right-4 max-w-md mx-auto"
        >
          <Card className="rounded-3xl border-0 shadow-2xl bg-purple-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-center space-x-8">
                <Button variant="ghost" className="text-white hover:bg-white/10 p-3">
                  <div className="flex flex-col items-center space-y-1">
                    <div className="w-6 h-1 bg-white/60 rounded" />
                    <div className="w-4 h-1 bg-white/60 rounded" />
                    <div className="w-6 h-1 bg-white/60 rounded" />
                  </div>
                </Button>
                
                <Button variant="ghost" className="text-white hover:bg-white/10 p-3">
                  <Share size={24} />
                </Button>
                
                <Button variant="ghost" className="text-white hover:bg-white/10 p-3">
                  <Plus size={24} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}