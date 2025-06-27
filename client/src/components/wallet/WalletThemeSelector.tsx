import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Palette, Check, Wallet, Sparkles, Sun, Moon, Zap, Leaf, Crown, Eye } from 'lucide-react';
import { useWalletTheme, WalletTheme } from './WalletThemeProvider';
import { triggerHapticFeedback } from '@/lib/telegram';

const themeIcons = {
  'nali-classic': Sparkles,
  'ocean-blue': Zap,
  'sunset-orange': Sun,
  'forest-green': Leaf,
  'royal-purple': Crown,
  'midnight-dark': Moon
};

interface WalletThemeSelectorProps {
  compact?: boolean;
}

export function WalletThemeSelector({ compact = false }: WalletThemeSelectorProps) {
  const { currentTheme, setTheme, themes } = useWalletTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<WalletTheme | null>(null);

  const handleThemeSelect = (theme: WalletTheme) => {
    triggerHapticFeedback('light');
    setTheme(theme.id);
    setIsOpen(false);
    setPreviewTheme(null);
  };

  const handlePreview = (theme: WalletTheme) => {
    triggerHapticFeedback('light');
    setPreviewTheme(theme);
  };

  const themeToDisplay = previewTheme || currentTheme;

  if (compact) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Themes
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-pink-600" />
              Wallet Themes
            </DialogTitle>
            <DialogDescription>
              Customize your wallet interface with beautiful themes
            </DialogDescription>
          </DialogHeader>
          
          <ThemeGrid 
            themes={themes}
            currentTheme={currentTheme}
            onThemeSelect={handleThemeSelect}
            onPreview={handlePreview}
            previewTheme={previewTheme}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Theme Preview */}
      <Card className="bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-pink-600" />
            Wallet Theme
          </CardTitle>
        </CardHeader>
        <CardContent>
          <WalletPreview theme={themeToDisplay} />
          {previewTheme && (
            <div className="mt-4 flex gap-2">
              <Button 
                onClick={() => handleThemeSelect(previewTheme)}
                className="flex-1"
              >
                Apply Theme
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setPreviewTheme(null)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Theme Selection Grid */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Available Themes</CardTitle>
        </CardHeader>
        <CardContent>
          <ThemeGrid 
            themes={themes}
            currentTheme={currentTheme}
            onThemeSelect={handleThemeSelect}
            onPreview={handlePreview}
            previewTheme={previewTheme}
          />
        </CardContent>
      </Card>
    </div>
  );
}

interface ThemeGridProps {
  themes: WalletTheme[];
  currentTheme: WalletTheme;
  onThemeSelect: (theme: WalletTheme) => void;
  onPreview: (theme: WalletTheme) => void;
  previewTheme: WalletTheme | null;
}

function ThemeGrid({ themes, currentTheme, onThemeSelect, onPreview, previewTheme }: ThemeGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {themes.map((theme) => {
        const IconComponent = themeIcons[theme.id as keyof typeof themeIcons] || Sparkles;
        const isActive = currentTheme.id === theme.id;
        const isPreviewing = previewTheme?.id === theme.id;
        
        return (
          <motion.div
            key={theme.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative"
          >
            <Card 
              className={`bg-white cursor-pointer transition-all duration-200 ${
                isActive 
                  ? 'ring-2 ring-pink-500 bg-pink-50' 
                  : isPreviewing
                  ? 'ring-2 ring-blue-400 bg-blue-50'
                  : 'hover:shadow-md'
              }`}
              onClick={() => onThemeSelect(theme)}
            >
              <CardContent className="p-4">
                {/* Theme Preview */}
                <div 
                  className="w-full h-24 rounded-lg mb-3 relative overflow-hidden"
                  style={{ background: theme.primaryGradient }}
                >
                  <div className="absolute inset-0 opacity-20">
                    <div 
                      className="w-6 h-6 rounded-full absolute top-2 left-2"
                      style={{ backgroundColor: theme.cardColor }}
                    />
                    <div 
                      className="w-8 h-2 rounded absolute top-3 left-10"
                      style={{ backgroundColor: theme.cardColor }}
                    />
                    <div 
                      className="w-12 h-2 rounded absolute bottom-3 left-2"
                      style={{ backgroundColor: theme.cardColor }}
                    />
                  </div>
                  
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute top-2 right-2">
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-green-600" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Theme Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconComponent 
                      className="w-4 h-4" 
                      style={{ color: theme.accentColor }}
                    />
                    <span className="font-medium text-sm">{theme.name}</span>
                  </div>
                  
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreview(theme);
                      }}
                      className="h-6 w-6 p-0"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Theme badges */}
                <div className="flex gap-1 mt-2">
                  {theme.id === 'nali-classic' && (
                    <Badge variant="secondary" className="text-xs">Original</Badge>
                  )}
                  {theme.id === 'midnight-dark' && (
                    <Badge variant="secondary" className="text-xs">Dark</Badge>
                  )}
                  {['ocean-blue', 'forest-green'].includes(theme.id) && (
                    <Badge variant="secondary" className="text-xs">Cool</Badge>
                  )}
                  {['sunset-orange', 'royal-purple'].includes(theme.id) && (
                    <Badge variant="secondary" className="text-xs">Warm</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

interface WalletPreviewProps {
  theme: WalletTheme;
}

function WalletPreview({ theme }: WalletPreviewProps) {
  return (
    <div 
      className="w-full rounded-lg p-6 transition-all duration-300"
      style={{ 
        background: theme.backgroundColor,
        color: theme.textColor 
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold">My Wallet</h3>
        <Wallet className="w-6 h-6" style={{ color: theme.iconColor }} />
      </div>

      {/* Balance Card */}
      <div 
        className="rounded-lg p-4 mb-4"
        style={{ 
          background: theme.primaryGradient,
          color: 'white'
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Total Balance</p>
            <p className="text-2xl font-bold">$1,234.56</p>
          </div>
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        {['Send', 'Receive', 'Swap'].map((action) => (
          <div
            key={action}
            className="p-3 rounded-lg text-center text-sm font-medium"
            style={{ 
              backgroundColor: theme.cardColor,
              color: theme.textColor,
              border: `1px solid ${theme.accentColor}20`
            }}
          >
            {action}
          </div>
        ))}
      </div>

      {/* Recent Transaction */}
      <div className="mt-4">
        <div 
          className="flex items-center justify-between p-3 rounded-lg"
          style={{ 
            backgroundColor: theme.cardColor,
            border: `1px solid ${theme.accentColor}20`
          }}
        >
          <div className="flex items-center gap-3">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: theme.accentColor }}
            >
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium">Recent Transaction</p>
              <p className="text-xs opacity-70">2 minutes ago</p>
            </div>
          </div>
          <p className="font-medium" style={{ color: theme.accentColor }}>
            +$25.00
          </p>
        </div>
      </div>
    </div>
  );
}