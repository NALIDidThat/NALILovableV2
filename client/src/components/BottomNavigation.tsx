import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Home, Zap, MapPin, Trophy, User, Sparkles } from "lucide-react";
import { triggerHapticFeedback } from "@/lib/telegram";

interface NavItem {
  path: string;
  icon: React.ComponentType<any>;
  label: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { path: "/dashboard", icon: Home, label: "Dashboard" },
  { path: "/explore", icon: Sparkles, label: "Explore" },
  { path: "/local-node", icon: MapPin, label: "Local Node" },
  { path: "/insights", icon: Trophy, label: "Achievements" },
  { path: "/profile", icon: User, label: "Profile" },
  { path: "/profile", icon: User, label: "Profile" },
];

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const handleNavigation = (path: string) => {
    triggerHapticFeedback('light');
    setLocation(path);
  };

  const isActive = (path: string) => location === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200/80 z-50 safe-area-inset-bottom">
      <div className="flex justify-around items-center py-3 px-4 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <motion.button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl min-w-[64px] transition-all duration-300 relative ${
                active 
                  ? 'text-white' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
              }`}
              whileTap={{ scale: 0.92 }}
            >
              {active && (
                <motion.div
                  layoutId="activeBackground"
                  className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl shadow-lg"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                />
              )}
              
              <motion.div
                className="relative z-10"
                initial={false}
                animate={{ 
                  scale: active ? 1.1 : 1,
                  y: active ? -1 : 0
                }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Icon 
                  size={22} 
                  className={`transition-colors ${active ? 'text-white' : 'text-gray-500'}`}
                  strokeWidth={active ? 2.5 : 2}
                />
              </motion.div>
              
              <motion.span 
                className={`text-xs mt-1.5 font-semibold transition-colors relative z-10 ${
                  active ? 'text-white' : 'text-gray-500'
                }`}
                initial={false}
                animate={{ 
                  scale: active ? 1.05 : 1
                }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                {item.label}
              </motion.span>

              {item.badge && item.badge > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center z-20"
                >
                  {item.badge > 99 ? '99+' : item.badge}
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}