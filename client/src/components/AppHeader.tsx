import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Home, Target, MapPin, BarChart3, User, Settings, HelpCircle, LogOut, Bot, Trophy, Brain, Wallet, MessageCircle, CheckSquare } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { triggerHapticFeedback } from '@/lib/telegram';

interface AppHeaderProps {
  hideOnPaths?: string[];
}

export default function AppHeader({ hideOnPaths = [] }: AppHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  // Hide header on specific paths
  if (hideOnPaths.includes(location)) {
    return null;
  }

  // Logout mutation
  const authMutation = useMutation({
    mutationFn: async () => {
      localStorage.removeItem('nali_user_id');
      return Promise.resolve();
    },
    onSuccess: () => {
      triggerHapticFeedback('medium');
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      setLocation('/auth');
    }
  });

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: CheckSquare, label: 'Milestone Tracker', path: '/milestone-tracker' },
    { icon: Bot, label: 'NALI Agent', path: '/ai-agent' },
    { icon: Target, label: 'Explore', path: '/explore' },
    { icon: BarChart3, label: 'Insights', path: '/insights' },
    { icon: MessageCircle, label: 'Partner Chat', path: '/partnership-chat' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  const actionItems = [
    { icon: Brain, label: 'Analytics', path: '/insights' },
  ];

  const bottomMenuItems = [
    { icon: Wallet, label: 'Wallet', path: '/wallet' },
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: HelpCircle, label: 'Help & Support', path: '/help' },
    { icon: LogOut, label: 'Sign Out', path: '/auth' },
  ];

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      {/* Header */}
      <div className="fixed-header bg-white border-b border-gray-100 px-6 py-4 pt-safe-top max-w-md mx-auto">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard">
            <h1 className="text-2xl font-bold text-gray-900">NALI</h1>
          </Link>

          {/* Action Buttons and Menu */}
          <div className="flex items-center space-x-2">
            {/* Action Buttons */}
            {actionItems.map((item, index) => (
              <Button
                key={item.label}
                variant="ghost"
                size="sm"
                className="text-gray-700 p-2"
                onClick={() => {
                  triggerHapticFeedback('light');
                  if ((item as any).action) {
                    (item as any).action();
                  } else if (item.path) {
                    setLocation(item.path);
                  }
                }}
                disabled={item.label === 'Sign Out' && authMutation.isPending}
              >
                <item.icon size={20} />
              </Button>
            ))}

            {/* Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMenu}
              className="p-2"
            >
              {isMenuOpen ? (
                <X size={24} className="text-gray-700" />
              ) : (
                <Menu size={24} className="text-gray-700" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Dropdown Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/20 z-30"
              onClick={closeMenu}
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-20 right-6 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-[1100] overflow-hidden max-w-[calc(100vw-3rem)]"
            >
              {/* Main Menu Items */}
              <div className="py-2">
                {menuItems.map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.2 }}
                  >
                    <Link href={item.path}>
                      <button
                        onClick={closeMenu}
                        className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-150 ${
                          location === item.path ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                        }`}
                      >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* Bottom Menu Items */}
              <div className="py-2">
                {bottomMenuItems.map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (menuItems.length + index) * 0.03, duration: 0.2 }}
                  >
                    <Link href={item.path}>
                      <button
                        onClick={closeMenu}
                        className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-150 ${
                          item.label === 'Sign Out' ? 'text-red-600 hover:bg-red-50' : 'text-gray-700'
                        }`}
                      >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}