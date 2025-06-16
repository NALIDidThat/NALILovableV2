import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Home, Target, Wallet, User } from "lucide-react";
import { triggerHapticFeedback } from "@/lib/telegram";

interface NavItem {
  path: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
}

const navItems: NavItem[] = [
  { path: "/dashboard", icon: Home, label: "Home" },
  { path: "/activity-selection", icon: Target, label: "Activities" },
  { path: "/wallet", icon: Wallet, label: "Wallet" },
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
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center py-2 px-4 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <motion.button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className={`flex flex-col items-center justify-center p-2 rounded-lg min-w-[60px] transition-colors ${
                active 
                  ? 'text-purple-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                initial={false}
                animate={{ 
                  scale: active ? 1.1 : 1,
                  y: active ? -2 : 0
                }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Icon 
                  size={24} 
                  className={active ? 'text-purple-600' : 'text-gray-500'} 
                />
              </motion.div>
              <span 
                className={`text-xs mt-1 font-medium transition-colors ${
                  active ? 'text-purple-600' : 'text-gray-500'
                }`}
              >
                {item.label}
              </span>
              {active && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute -top-1 w-8 h-1 bg-purple-600 rounded-full"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}