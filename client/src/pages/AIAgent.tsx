import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Clock, CheckCircle2, ArrowLeft, Mic, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Haptic feedback function for Telegram
const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp?.HapticFeedback) {
    try {
      (window as any).Telegram.WebApp.HapticFeedback.impactOccurred(type);
    } catch (error) {
      console.log('Haptic feedback not supported');
    }
  }
};

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'task';
}

interface AITask {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  dueDate?: Date;
  category?: string;
}

export default function AIAgent() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm NALI, your personal development AI coach 🚀 I'm here to help you achieve meaningful growth through structured guidance and goal setting. Whether you want to boost productivity, build better habits, or set SMART goals, I'm ready to support your journey. What area of personal development would you like to focus on today?",
      sender: 'ai',
      timestamp: new Date(),
      type: 'text'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [aiTasks, setAiTasks] = useState<AITask[]>([
    {
      id: '1',
      title: 'Complete morning meditation',
      description: 'Start your day with 10 minutes of mindfulness meditation to improve focus',
      priority: 'medium',
      status: 'pending',
      createdAt: new Date(),
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      category: 'mindfulness'
    },
    {
      id: '2',
      title: 'Review weekly goals',
      description: 'Take 15 minutes to review and adjust your weekly objectives',
      priority: 'high',
      status: 'in-progress',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      category: 'goals'
    }
  ]);

  const chatHistory = messages.filter(msg => msg.type === 'text');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    triggerHapticFeedback('light');

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputValue.trim(),
          history: chatHistory.slice(-5)
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check if AI suggested creating a task
      if (data.suggestedTask) {
        const newTask: AITask = {
          id: Date.now().toString(),
          title: data.suggestedTask.title,
          description: data.suggestedTask.description,
          priority: data.suggestedTask.priority || 'medium',
          status: 'pending',
          createdAt: new Date(),
          dueDate: data.suggestedTask.dueDate ? new Date(data.suggestedTask.dueDate) : undefined,
          category: data.suggestedTask.category || 'general'
        };
        setAiTasks(prev => [newTask, ...prev]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      
      let errorContent = "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.";
      
      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('fetch')) {
          errorContent = "Connection lost. Please check your internet connection and try again.";
        } else if (error.message.includes('timeout')) {
          errorContent = "Request timed out. The servers might be busy. Please try again.";
        } else if (error.message.includes('429')) {
          errorContent = "Too many requests. Please wait a moment before trying again.";
        } else if (error.message.includes('500')) {
          errorContent = "Server error. Our team has been notified. Please try again later.";
        }
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: errorContent,
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMessage]);
      
      // Add retry suggestion after a delay
      setTimeout(() => {
        const retryMessage: Message = {
          id: (Date.now() + 2).toString(),
          content: "💡 If the problem persists, try refreshing the page or check that your internet connection is stable.",
          sender: 'ai',
          timestamp: new Date(),
          type: 'text'
        };
        setMessages(prev => [...prev, retryMessage]);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const updateTaskStatus = (taskId: string, status: AITask['status']) => {
    triggerHapticFeedback('medium');
    setAiTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, status } : task
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'productivity': return 'bg-blue-100 text-blue-800';
      case 'mindfulness': return 'bg-purple-100 text-purple-800';
      case 'communication': return 'bg-teal-100 text-teal-800';
      case 'habits': return 'bg-orange-100 text-orange-800';
      case 'goals': return 'bg-pink-100 text-pink-800';
      case 'learning': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 max-w-md pb-28">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 bg-white rounded-xl shadow-sm p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              triggerHapticFeedback('light');
              setLocation('/dashboard');
            }}
            className="text-gray-600 hover:bg-gray-50 p-2 rounded-full"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-gradient-to-r from-[#f20789] to-pink-600 text-white text-sm font-medium">
                AI
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h1 className="text-gray-900 font-semibold text-lg">NALI Agent</h1>
              <p className="text-xs text-gray-500">Personal Growth AI</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMessages([messages[0]])}
            className="text-gray-400 hover:bg-gray-50 p-2 rounded-full"
            title="Clear chat"
          >
            <Plus size={16} className="rotate-45" />
          </Button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Button
            variant="outline"
            size="sm"
            className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-[#f20789] transition-all duration-200 h-12 flex flex-col items-center justify-center rounded-xl shadow-sm"
            onClick={() => {
              triggerHapticFeedback('light');
              setInputValue("Help me set a SMART goal for personal growth");
              setActiveTab('chat');
            }}
          >
            <Bot size={16} className="mb-1 text-[#f20789]" />
            <span className="text-xs font-medium">Set SMART Goal</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-[#f20789] transition-all duration-200 h-12 flex flex-col items-center justify-center rounded-xl shadow-sm"
            onClick={() => {
              triggerHapticFeedback('light');
              setInputValue("I want to improve my productivity and build better habits");
              setActiveTab('chat');
            }}
          >
            <CheckCircle2 size={16} className="mb-1 text-[#f20789]" />
            <span className="text-xs font-medium">Boost Productivity</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-[#f20789] transition-all duration-200 h-12 flex flex-col items-center justify-center rounded-xl shadow-sm"
            onClick={() => {
              triggerHapticFeedback('light');
              setInputValue("Help me build a morning routine for better energy");
              setActiveTab('chat');
            }}
          >
            <Clock size={16} className="mb-1 text-[#f20789]" />
            <span className="text-xs font-medium">Morning Routine</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-[#f20789] transition-all duration-200 h-12 flex flex-col items-center justify-center rounded-xl shadow-sm"
            onClick={() => {
              triggerHapticFeedback('light');
              setInputValue("What habits should I focus on this week?");
              setActiveTab('chat');
            }}
          >
            <Plus size={16} className="mb-1 text-[#f20789]" />
            <span className="text-xs font-medium">Weekly Focus</span>
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => {
          triggerHapticFeedback('light');
          setActiveTab(value);
        }} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white rounded-xl shadow-sm border border-gray-100 p-1">
            <TabsTrigger 
              value="chat" 
              className="rounded-lg data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-600 font-medium transition-all duration-200"
            >
              <Bot size={16} className="mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="rounded-lg data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-600 font-medium transition-all duration-200"
            >
              <Clock size={16} className="mr-2" />
              History
            </TabsTrigger>
            <TabsTrigger 
              value="tasks" 
              className="rounded-lg data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-600 font-medium transition-all duration-200"
            >
              <CheckCircle2 size={16} className="mr-2" />
              Tasks
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat" className="mt-6">
            <Card className="bg-white border border-gray-100 shadow-lg rounded-2xl">
              <CardContent className="p-0">
                {/* Messages Area */}
                <ScrollArea className="h-96 p-4">
                  <div className="space-y-4">
                    <AnimatePresence>
                      {messages.map((message) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`flex items-start space-x-3 max-w-[85%] ${
                            message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                          }`}>
                            <Avatar className="h-9 w-9 flex-shrink-0">
                              <AvatarFallback className={`text-white text-xs font-medium ${
                                message.sender === 'user' ? 'bg-gray-500' : 'bg-gradient-to-r from-[#f20789] to-pink-600'
                              }`}>
                                {message.sender === 'user' ? 'U' : 'AI'}
                              </AvatarFallback>
                            </Avatar>
                            <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                              message.sender === 'user'
                                ? 'bg-[#f20789] text-white'
                                : 'bg-gray-50 text-gray-900 border border-gray-100'
                            }`}>
                              <p className="text-sm leading-relaxed">{message.content}</p>
                              <span className="text-xs opacity-70 mt-2 block">
                                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-gradient-to-r from-[#f20789] to-pink-600 text-white text-xs font-medium">
                              AI
                            </AvatarFallback>
                          </Avatar>
                          <div className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-[#f20789] rounded-full animate-bounce" />
                              <div className="w-2 h-2 bg-[#f20789] rounded-full animate-bounce delay-100" />
                              <div className="w-2 h-2 bg-[#f20789] rounded-full animate-bounce delay-200" />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="border-t border-gray-100 p-4 bg-gray-50/50">
                  <div className="flex items-center space-x-3">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask NALI about your personal growth goals..."
                      className="flex-1 border-gray-200 bg-white focus:bg-white focus:border-[#f20789] rounded-xl h-11"
                      disabled={isLoading}
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={!inputValue.trim() || isLoading}
                      className="bg-[#f20789] hover:bg-[#d1066f] text-white rounded-xl h-11 w-11 p-0 shadow-sm"
                    >
                      <Send size={18} />
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl h-11 w-11 p-0 border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                      onClick={() => {
                        // Voice input feature implementation
                        triggerHapticFeedback('medium');
                        // Check if browser supports speech recognition
                        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                          const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                          const recognition = new SpeechRecognition();
                          recognition.continuous = false;
                          recognition.interimResults = false;
                          recognition.lang = 'en-US';
                          
                          recognition.onstart = () => {
                            setIsLoading(true);
                          };
                          
                          recognition.onresult = (event: any) => {
                            const transcript = event.results[0][0].transcript;
                            setInputValue(transcript);
                            setIsLoading(false);
                          };
                          
                          recognition.onerror = () => {
                            setIsLoading(false);
                          };
                          
                          recognition.start();
                        } else {
                          // Fallback: show message about voice input
                          alert('Voice input not supported in this browser. Please type your message.');
                        }
                      }}
                    >
                      <Mic size={18} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="mt-6">
            <Card className="bg-white border border-gray-100 shadow-lg rounded-2xl">
              <CardContent className="p-4">
                <div className="space-y-4">
                  {chatHistory.length > 0 ? (
                    chatHistory.map((message) => (
                      <div key={message.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                        <div className="flex items-start space-x-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className={`text-white text-xs font-medium ${
                              message.sender === 'user' ? 'bg-gray-500' : 'bg-gradient-to-r from-[#f20789] to-pink-600'
                            }`}>
                              {message.sender === 'user' ? 'U' : 'AI'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 bg-gray-50 rounded-xl p-3 border border-gray-100">
                            <p className="text-sm text-gray-900 leading-relaxed">{message.content}</p>
                            <div className="flex items-center space-x-2 mt-2">
                              <Clock size={12} className="text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {message.timestamp.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                        <Clock className="text-gray-300" size={32} />
                      </div>
                      <h3 className="text-gray-700 font-medium mb-2">No chat history yet</h3>
                      <p className="text-gray-500 text-sm">Your conversations with NALI will appear here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Tasks Tab */}
          <TabsContent value="tasks" className="mt-6">
            <div className="space-y-4">
              {aiTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white border border-gray-100 shadow-lg rounded-2xl hover:shadow-xl transition-all duration-200">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 pr-4">
                          <h3 className="font-semibold text-gray-900 mb-2 text-base">{task.title}</h3>
                          <p className="text-sm text-gray-600 leading-relaxed mb-3">{task.description}</p>
                          <div className="flex items-center flex-wrap gap-2">
                            {task.category && (
                              <Badge className={`text-xs font-medium px-2 py-1 ${getCategoryColor(task.category)}`}>
                                {task.category}
                              </Badge>
                            )}
                            <Badge className={`text-xs font-medium px-2 py-1 ${getPriorityColor(task.priority)}`}>
                              {task.priority.toUpperCase()}
                            </Badge>
                            <Badge className={`text-xs font-medium px-2 py-1 ${getStatusColor(task.status)}`}>
                              {task.status.replace('-', ' ').toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        {task.status !== 'completed' && (
                          <Button
                            onClick={() => updateTaskStatus(task.id, 'completed')}
                            variant="ghost"
                            size="sm"
                            className="text-green-600 hover:bg-green-50 hover:text-green-700 p-2 rounded-full"
                          >
                            <CheckCircle2 size={18} />
                          </Button>
                        )}
                      </div>
                      {task.dueDate && (
                        <div className="flex items-center space-x-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                          <Clock size={14} />
                          <span>Due: {task.dueDate.toLocaleDateString()}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
              {aiTasks.length === 0 && (
                <Card className="bg-white border border-gray-100 shadow-lg rounded-2xl">
                  <CardContent className="p-12 text-center">
                    <div className="bg-gray-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="text-gray-300" size={40} />
                    </div>
                    <h3 className="text-gray-700 font-semibold mb-2 text-lg">No AI tasks yet</h3>
                    <p className="text-gray-500 text-sm mb-4">Chat with NALI to get personalized task suggestions</p>
                    <Button
                      onClick={() => {
                        setActiveTab('chat');
                        setInputValue("Help me create a productive task for today");
                      }}
                      className="bg-[#f20789] hover:bg-[#d1066f] text-white rounded-xl px-6"
                    >
                      Start Chatting
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Bottom Quick Access Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="fixed bottom-6 left-4 right-4 max-w-md mx-auto"
        >
          <Card className="rounded-2xl border border-gray-100 shadow-2xl bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-600 rounded-full flex items-center justify-center">
                    <Bot size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-gray-900 text-sm font-medium">Quick Actions</p>
                    <p className="text-gray-500 text-xs">Voice or text with NALI</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    className="rounded-full w-11 h-11 p-0 border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                    onClick={() => {
                      setActiveTab('chat');
                      setInputValue("What should I focus on today?");
                    }}
                  >
                    <Send size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full w-11 h-11 p-0 border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                    onClick={() => {
                      // Voice input feature implementation
                      triggerHapticFeedback('medium');
                      // Check if browser supports speech recognition
                      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                        const recognition = new SpeechRecognition();
                        recognition.continuous = false;
                        recognition.interimResults = false;
                        recognition.lang = 'en-US';
                        
                        recognition.onstart = () => {
                          setIsLoading(true);
                        };
                        
                        recognition.onresult = (event: any) => {
                          const transcript = event.results[0][0].transcript;
                          setActiveTab('chat');
                          setInputValue(transcript);
                          setIsLoading(false);
                        };
                        
                        recognition.onerror = () => {
                          setIsLoading(false);
                        };
                        
                        recognition.start();
                      } else {
                        // Fallback: show message about voice input
                        alert('Voice input not supported in this browser. Please type your message.');
                      }
                    }}
                  >
                    <Mic size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}