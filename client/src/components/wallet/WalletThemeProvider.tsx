import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface WalletTheme {
  id: string;
  name: string;
  primaryGradient: string;
  secondaryGradient: string;
  backgroundColor: string;
  cardColor: string;
  textColor: string;
  accentColor: string;
  iconColor: string;
}

export const walletThemes: WalletTheme[] = [
  {
    id: 'nali-classic',
    name: 'NALI Classic',
    primaryGradient: 'linear-gradient(135deg, #f20789 0%, #8e44ad 100%)',
    secondaryGradient: 'linear-gradient(135deg, #ff6b9d 0%, #c44569 100%)',
    backgroundColor: '#ffffff',
    cardColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#f20789',
    iconColor: '#f20789'
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    primaryGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    secondaryGradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
    backgroundColor: '#f8faff',
    cardColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#667eea',
    iconColor: '#667eea'
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    primaryGradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    secondaryGradient: 'linear-gradient(135deg, #ff7675 0%, #fd79a8 100%)',
    backgroundColor: '#fffbf8',
    cardColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#ff7675',
    iconColor: '#ff7675'
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    primaryGradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
    secondaryGradient: 'linear-gradient(135deg, #55a3ff 0%, #003d82 100%)',
    backgroundColor: '#f8fffc',
    cardColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#00b894',
    iconColor: '#00b894'
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    primaryGradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
    secondaryGradient: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
    backgroundColor: '#fafaff',
    cardColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#6c5ce7',
    iconColor: '#6c5ce7'
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    primaryGradient: 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)',
    secondaryGradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
    backgroundColor: '#2d3436',
    cardColor: '#636e72',
    textColor: '#ffffff',
    accentColor: '#74b9ff',
    iconColor: '#74b9ff'
  }
];

interface WalletThemeContextType {
  currentTheme: WalletTheme;
  setTheme: (themeId: string) => void;
  themes: WalletTheme[];
}

const WalletThemeContext = createContext<WalletThemeContextType | null>(null);

interface WalletThemeProviderProps {
  children: ReactNode;
}

export function WalletThemeProvider({ children }: WalletThemeProviderProps) {
  const [currentTheme, setCurrentTheme] = useState<WalletTheme>(walletThemes[0]);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedThemeId = localStorage.getItem('nali-wallet-theme');
    if (savedThemeId) {
      const theme = walletThemes.find(t => t.id === savedThemeId);
      if (theme) {
        setCurrentTheme(theme);
      }
    }
  }, []);

  const setTheme = (themeId: string) => {
    const theme = walletThemes.find(t => t.id === themeId);
    if (theme) {
      setCurrentTheme(theme);
      localStorage.setItem('nali-wallet-theme', themeId);
    }
  };

  const value: WalletThemeContextType = {
    currentTheme,
    setTheme,
    themes: walletThemes
  };

  return (
    <WalletThemeContext.Provider value={value}>
      {children}
    </WalletThemeContext.Provider>
  );
}

export function useWalletTheme(): WalletThemeContextType {
  const context = useContext(WalletThemeContext);
  if (!context) {
    throw new Error('useWalletTheme must be used within a WalletThemeProvider');
  }
  return context;
}