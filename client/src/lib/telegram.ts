export interface TelegramWebApp {
  ready(): void;
  close(): void;
  expand(): void;
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    setText(text: string): void;
    onClick(callback: () => void): void;
    offClick(callback: () => void): void;
    show(): void;
    hide(): void;
    enable(): void;
    disable(): void;
  };
  HapticFeedback: {
    impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
    notificationOccurred(type: 'error' | 'success' | 'warning'): void;
    selectionChanged(): void;
  };
  initData: string;
  initDataUnsafe: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
      language_code?: string;
    };
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    link_color?: string;
    button_color?: string;
    button_text_color?: string;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp;
    };
  }
}

export const getTelegramWebApp = (): TelegramWebApp | null => {
  return window.Telegram?.WebApp || null;
};

export const initTelegramWebApp = (): TelegramWebApp | null => {
  const webApp = getTelegramWebApp();
  if (webApp) {
    webApp.ready();
    webApp.expand();
  }
  return webApp;
};

export const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'impact' | 'selection' = 'light') => {
  const webApp = getTelegramWebApp();
  
  // Check if HapticFeedback is supported and available
  if (webApp?.HapticFeedback && typeof webApp.HapticFeedback.impactOccurred === 'function') {
    try {
      // Check Telegram WebApp version for haptic feedback support
      const version = parseFloat(webApp.version || '0');
      if (version >= 6.1) { // HapticFeedback is supported from version 6.1+
        if (type === 'selection') {
          webApp.HapticFeedback.selectionChanged();
        } else if (type === 'impact') {
          webApp.HapticFeedback.notificationOccurred('success');
        } else {
          webApp.HapticFeedback.impactOccurred(type);
        }
      }
    } catch (error) {
      // Silently handle haptic feedback errors - don't log to console to avoid spam
      // Fallback to navigator vibration API if available
      if (navigator.vibrate && type !== 'selection') {
        const vibrationMap = {
          light: 50,
          medium: 100,
          heavy: 200,
          impact: 150
        };
        navigator.vibrate(vibrationMap[type] || 50);
      }
    }
  } else if (navigator.vibrate && type !== 'selection') {
    // Fallback to standard vibration API
    const vibrationMap = {
      light: 50,
      medium: 100,
      heavy: 200,
      impact: 150
    };
    navigator.vibrate(vibrationMap[type] || 50);
  }
};

export const getTelegramUser = () => {
  const webApp = getTelegramWebApp();
  return webApp?.initDataUnsafe?.user || null;
};

export const useTelegram = () => {
  const webApp = getTelegramWebApp();
  
  const shareToTelegram = (text: string, url?: string) => {
    if (webApp) {
      // Use Telegram Web App's sharing capabilities if available
      const shareText = url ? `${text}\n\n${url}` : text;
      
      // For now, we'll copy to clipboard as a fallback
      navigator.clipboard.writeText(shareText).then(() => {
        console.log('Shared content copied to clipboard');
      }).catch(() => {
        console.log('Failed to copy to clipboard');
      });
    }
  };

  return {
    webApp,
    shareToTelegram,
    isInTelegram: !!webApp,
    user: webApp?.initDataUnsafe?.user
  };
};
