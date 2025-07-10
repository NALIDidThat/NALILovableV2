import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { initTelegramWebApp, getTelegramWebApp, TelegramWebApp } from '@/lib/telegram';

interface TelegramContextType {
  webApp: TelegramWebApp | null;
  user: any;
  isReady: boolean;
}

const TelegramContext = createContext<TelegramContextType>({
  webApp: null,
  user: null,
  isReady: false,
});

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const telegram = initTelegramWebApp();
    if (telegram) {
      setWebApp(telegram);
      setUser(telegram.initDataUnsafe?.user || null);
      setIsReady(true);
      
      // Set theme colors for better integration
      try {
        if (telegram.themeParams) {
          document.documentElement.style.setProperty('--tg-bg-color', telegram.themeParams.bg_color || '#ffffff');
          document.documentElement.style.setProperty('--tg-text-color', telegram.themeParams.text_color || '#000000');
          document.documentElement.style.setProperty('--tg-button-color', telegram.themeParams.button_color || '#f20789');
        }
      } catch (error) {
        // Silently handle theme errors
      }
    } else {
      // Fallback for development
      setIsReady(true);
    }
  }, []);

  const contextValue = { webApp, user, isReady };
  
  return React.createElement(
    TelegramContext.Provider,
    { value: contextValue },
    children
  );
}

export const useTelegram = () => {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error('useTelegram must be used within TelegramProvider');
  }
  return context;
};