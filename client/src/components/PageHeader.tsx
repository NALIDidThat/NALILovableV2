import { motion } from "framer-motion";
import { ArrowLeft, Bell, Settings, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  showSettings?: boolean;
  showSearch?: boolean;
  backPath?: string;
  onBackClick?: () => void;
  rightAction?: React.ReactNode;
  notificationCount?: number;
}

export default function PageHeader({
  title,
  subtitle,
  showBack = false,
  showNotifications = false,
  showSettings = false,
  showSearch = false,
  backPath,
  onBackClick,
  rightAction,
  notificationCount = 0
}: PageHeaderProps) {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    if (onBackClick) {
      onBackClick();
    } else if (backPath) {
      setLocation(backPath);
    } else {
      window.history.back();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/95 backdrop-blur-lg border-b border-gray-200/80 sticky top-0 z-40"
    >
      <div className="flex items-center justify-between px-4 py-4 max-w-md mx-auto">
        {/* Left side */}
        <div className="flex items-center space-x-3">
          {showBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 rounded-xl"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </Button>
          )}
          
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-gray-600 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-2">
          {showSearch && (
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-100 rounded-xl"
            >
              <Search size={20} className="text-gray-600" />
            </Button>
          )}

          {showNotifications && (
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-100 rounded-xl relative"
            >
              <Bell size={20} className="text-gray-600" />
              {notificationCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center"
                >
                  {notificationCount > 99 ? '99+' : notificationCount}
                </motion.div>
              )}
            </Button>
          )}

          {showSettings && (
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-100 rounded-xl"
            >
              <Settings size={20} className="text-gray-600" />
            </Button>
          )}

          {rightAction}
        </div>
      </div>
    </motion.div>
  );
}