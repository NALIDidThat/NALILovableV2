import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Users, 
  Calendar, 
  MessageCircle, 
  Star, 
  Award, 
  Clock, 
  Navigation,
  CheckCircle,
  Plus,
  Search,
  Filter,
  ArrowRight,
  BookOpen,
  Coffee,
  Building,
  Wifi
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/PageHeader';
import BottomNavigation from '@/components/BottomNavigation';

interface LocalNode {
  id: string;
  name: string;
  type: 'library' | 'school' | 'community_center' | 'coworking';
  address: string;
  distance: string;
  members: number;
  isVerified: boolean;
  isConnected: boolean;
  rating: number;
  amenities: string[];
  nextEvent?: {
    title: string;
    time: string;
    participants: number;
  };
}

interface NodeActivity {
  id: string;
  title: string;
  description: string;
  nodeId: string;
  nodeName: string;
  time: string;
  participants: number;
  maxParticipants: number;
  category: 'study' | 'networking' | 'workshop' | 'social';
  isJoined: boolean;
}

export default function LocalNode() {
  const [userType, setUserType] = useState<string>('');
  const [selectedTab, setSelectedTab] = useState<'nodes' | 'activities'>('nodes');

  useEffect(() => {
    const type = localStorage.getItem('nali_user_type') || 'professional';
    setUserType(type);
  }, []);

  const getLocalNodes = (): LocalNode[] => {
    return [
      {
        id: '1',
        name: 'Central Community Library',
        type: 'library',
        address: '123 Main Street, Downtown',
        distance: '0.3 miles',
        members: 45,
        isVerified: true,
        isConnected: true,
        rating: 4.8,
        amenities: ['wifi', 'study_rooms', 'events'],
        nextEvent: {
          title: 'Study Group Session',
          time: 'Today 6:00 PM',
          participants: 8
        }
      },
      {
        id: '2',
        name: 'Innovation Hub CoWorking',
        type: 'coworking',
        address: '456 Tech Boulevard',
        distance: '0.7 miles',
        members: 32,
        isVerified: true,
        isConnected: false,
        rating: 4.6,
        amenities: ['wifi', 'meeting_rooms', 'coffee'],
        nextEvent: {
          title: 'Professional Networking',
          time: 'Tomorrow 7:00 PM',
          participants: 15
        }
      },
      {
        id: '3',
        name: 'Riverside Community Center',
        type: 'community_center',
        address: '789 River Road',
        distance: '1.2 miles',
        members: 28,
        isVerified: true,
        isConnected: false,
        rating: 4.4,
        amenities: ['events', 'workshops', 'family_friendly']
      },
      {
        id: '4',
        name: 'Westfield High School',
        type: 'school',
        address: '321 Education Way',
        distance: '1.5 miles',
        members: 67,
        isVerified: true,
        isConnected: false,
        rating: 4.7,
        amenities: ['library', 'auditorium', 'sports']
      }
    ];
  };

  const getNodeActivities = (): NodeActivity[] => {
    return [
      {
        id: '1',
        title: 'Accountability Study Session',
        description: 'Join fellow learners for a focused 2-hour study session with break intervals',
        nodeId: '1',
        nodeName: 'Central Community Library',
        time: 'Today 6:00 PM',
        participants: 8,
        maxParticipants: 12,
        category: 'study',
        isJoined: true
      },
      {
        id: '2',
        title: 'Professional Networking Mixer',
        description: 'Connect with local professionals, share experiences, and build your network',
        nodeId: '2',
        nodeName: 'Innovation Hub CoWorking',
        time: 'Tomorrow 7:00 PM',
        participants: 15,
        maxParticipants: 25,
        category: 'networking',
        isJoined: false
      },
      {
        id: '3',
        title: 'Parent-Child Learning Workshop',
        description: 'Interactive activities designed for parents and children to learn together',
        nodeId: '3',
        nodeName: 'Riverside Community Center',
        time: 'Saturday 2:00 PM',
        participants: 6,
        maxParticipants: 10,
        category: 'workshop',
        isJoined: false
      },
      {
        id: '4',
        title: 'Teacher Collaboration Meeting',
        description: 'Monthly gathering for educators to share best practices and resources',
        nodeId: '4',
        nodeName: 'Westfield High School',
        time: 'Friday 4:00 PM',
        participants: 12,
        maxParticipants: 20,
        category: 'workshop',
        isJoined: false
      }
    ];
  };

  const nodes = getLocalNodes();
  const activities = getNodeActivities();
  const connectedNode = nodes.find(node => node.isConnected);

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'library': return <BookOpen size={20} className="text-blue-600" />;
      case 'school': return <Building size={20} className="text-green-600" />;
      case 'community_center': return <Users size={20} className="text-purple-600" />;
      case 'coworking': return <Coffee size={20} className="text-orange-600" />;
      default: return <MapPin size={20} className="text-gray-600" />;
    }
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity) {
      case 'wifi': return <Wifi size={14} />;
      case 'coffee': return <Coffee size={14} />;
      case 'events': return <Calendar size={14} />;
      default: return <Star size={14} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'study': return 'bg-blue-100 text-blue-700';
      case 'networking': return 'bg-green-100 text-green-700';
      case 'workshop': return 'bg-purple-100 text-purple-700';
      case 'social': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader 
        title="Local Node"
        rightAction={
          <Button variant="ghost" size="sm">
            <Search size={20} className="text-gray-600" />
          </Button>
        }
      />

      <div className="px-6 pb-20">
        {/* Connected Node Status */}
        {connectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-green-600 rounded-xl p-6 mb-6 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 mb-3">
              <CheckCircle size={20} className="text-white" />
              <h2 className="text-lg font-bold text-white">Connected Node</h2>
            </div>
            
            <div className="flex items-center space-x-3 mb-4">
              {getNodeIcon(connectedNode.type)}
              <div>
                <h3 className="font-semibold text-white">{connectedNode.name}</h3>
                <p className="text-green-100 text-sm">{connectedNode.address}</p>
              </div>
            </div>

            {connectedNode.nextEvent && (
              <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
                <p className="text-sm font-medium mb-1 text-white">Next Event</p>
                <p className="text-green-100 text-sm">{connectedNode.nextEvent.title}</p>
                <p className="text-green-200 text-xs">{connectedNode.nextEvent.time} • {connectedNode.nextEvent.participants} joined</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="flex bg-gray-100 rounded-lg p-1 mb-6"
        >
          <button
            onClick={() => setSelectedTab('nodes')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              selectedTab === 'nodes'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600'
            }`}
          >
            Nearby Nodes
          </button>
          <button
            onClick={() => setSelectedTab('activities')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
              selectedTab === 'activities'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600'
            }`}
          >
            Activities
          </button>
        </motion.div>

        {/* Tab Content */}
        {selectedTab === 'nodes' ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="space-y-4"
          >
            {nodes.map((node, index) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05, duration: 0.3 }}
                className={`bg-white rounded-xl p-4 border shadow-sm ${
                  node.isConnected ? 'border-nali-primary' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {getNodeIcon(node.type)}
                      <h3 className="font-semibold text-gray-900">{node.name}</h3>
                      {node.isVerified && (
                        <CheckCircle size={16} className="text-green-600" />
                      )}
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-2">{node.address}</p>
                    
                    <div className="flex items-center space-x-4 text-sm mb-3">
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Navigation size={14} />
                        <span>{node.distance}</span>
                      </span>
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Users size={14} />
                        <span>{node.members} members</span>
                      </span>
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Star size={14} />
                        <span>{node.rating}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 mb-3">
                      {node.amenities.slice(0, 3).map((amenity, idx) => (
                        <span key={idx} className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-full text-xs text-gray-600">
                          {getAmenityIcon(amenity)}
                          <span className="capitalize">{amenity.replace('_', ' ')}</span>
                        </span>
                      ))}
                    </div>

                    {node.nextEvent && (
                      <div className="bg-blue-50 rounded-lg p-3 mb-3">
                        <p className="text-sm font-medium text-blue-900 mb-1">{node.nextEvent.title}</p>
                        <p className="text-blue-700 text-xs">{node.nextEvent.time} • {node.nextEvent.participants} participants</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    {node.isConnected ? (
                      <Button variant="outline" size="sm" disabled>
                        Connected
                      </Button>
                    ) : (
                      <Button size="sm">
                        Connect
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="space-y-4"
          >
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05, duration: 0.3 }}
                className={`bg-white rounded-xl p-4 border shadow-sm ${
                  activity.isJoined ? 'border-nali-primary bg-nali-primary/5' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(activity.category)}`}>
                        {activity.category}
                      </span>
                      {activity.isJoined && (
                        <span className="bg-nali-primary text-white text-xs px-2 py-1 rounded-full">
                          Joined
                        </span>
                      )}
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2">{activity.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{activity.description}</p>
                    
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPin size={14} className="text-gray-400" />
                      <span className="text-sm text-gray-600">{activity.nodeName}</span>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Clock size={14} />
                        <span>{activity.time}</span>
                      </span>
                      <span className="flex items-center space-x-1 text-gray-500">
                        <Users size={14} />
                        <span>{activity.participants}/{activity.maxParticipants}</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    {activity.isJoined ? (
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    ) : (
                      <Button size="sm">
                        Join
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Create Activity Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="mt-8"
        >
          <Button className="w-full h-12 bg-nali-primary text-white hover:bg-nali-primary/90">
            <Plus size={20} className="mr-2" />
            {selectedTab === 'nodes' ? 'Register New Node' : 'Create Activity'}
          </Button>
        </motion.div>
      </div>

      <BottomNavigation />
    </div>
  );
}