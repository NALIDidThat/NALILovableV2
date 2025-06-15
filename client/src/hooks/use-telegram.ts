import { createContext, useContext, useEffect, useState } from 'react';
import { initTelegramWebApp, getTelegramWebApp, type TelegramWebApp } from '@/lib/telegram';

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

export const TelegramProvider = ({ children }: { children: React.ReactNode }) => {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const telegram = initTelegramWebApp();
    if (telegram) {
      setWebApp(telegram);
      setUser(telegram.initDataUnsafe?.user || null);
      setIsReady(true);
    } else {
      // Fallback for development
      setIsReady(true);
    }
  }, []);

  return (
    <TelegramContext.Provider value={{ webApp, user, isReady }}>
      {children}
    </TelegramContext.Provider>
  );
};

export const useTelegram = () => {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error('useTelegram must be used within TelegramProvider');
  }
  return context;
};
