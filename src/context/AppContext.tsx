import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserRole, Worker } from '../types';
import { initializeDatabaseSeed } from '../db';

export type ThemeMode = 'light' | 'dark';
export type FontSizeScale = 'normal' | 'large';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  fontSize: FontSizeScale;
  setFontSize: (size: FontSizeScale) => void;
  toggleFontSize: () => void;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  toggleOnline: () => void;
  activeVillage: string;
  setActiveVillage: (village: string) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  currentWorker: Worker;
  
  // Modals
  voiceModalOpen: boolean;
  setVoiceModalOpen: (open: boolean) => void;
  visionModalOpen: boolean;
  setVisionModalOpen: (open: boolean) => void;
  abdmModalOpen: boolean;
  setAbdmModalOpen: (open: boolean) => void;
  audioModalOpen: boolean;
  setAudioModalOpen: (open: boolean) => void;
  incentiveModalOpen: boolean;
  setIncentiveModalOpen: (open: boolean) => void;
  smsModalOpen: boolean;
  setSmsModalOpen: (open: boolean) => void;
  
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const defaultWorker: Worker = {
  id: 'wrk-1',
  name: 'Priya Kulkarni (ASHA)',
  phone: '+91 98221 00412',
  village_id: 'vil-1',
  village_name: 'Khed Shivapur'
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('worker');
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [fontSize, setFontSizeState] = useState<FontSizeScale>('large');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [activeVillage, setActiveVillage] = useState<string>('All');
  const [apiKey, setApiKeyState] = useState<string>(() => localStorage.getItem('medilink_groq_key') || '');
  const [currentWorker] = useState<Worker>(defaultWorker);
  
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [visionModalOpen, setVisionModalOpen] = useState(false);
  const [abdmModalOpen, setAbdmModalOpen] = useState(false);
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [incentiveModalOpen, setIncentiveModalOpen] = useState(false);
  const [smsModalOpen, setSmsModalOpen] = useState(false);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => setRefreshTrigger((prev) => prev + 1);

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem('medilink_theme', t);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  };

  const setFontSize = (size: FontSizeScale) => {
    setFontSizeState(size);
    localStorage.setItem('medilink_font_size', size);
  };

  const toggleFontSize = () => {
    const next = fontSize === 'normal' ? 'large' : 'normal';
    setFontSize(next);
  };

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    localStorage.setItem('medilink_groq_key', key);
  };

  const toggleOnline = () => {
    setIsOnline((prev) => !prev);
  };

  useEffect(() => {
    initializeDatabaseSeed();

    const savedTheme = localStorage.getItem('medilink_theme') as ThemeMode;
    if (savedTheme) {
      setThemeState(savedTheme);
    }

    const savedFontSize = localStorage.getItem('medilink_font_size') as FontSizeScale;
    if (savedFontSize) {
      setFontSizeState(savedFontSize);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        theme,
        setTheme,
        toggleTheme,
        fontSize,
        setFontSize,
        toggleFontSize,
        isOnline,
        setIsOnline,
        toggleOnline,
        activeVillage,
        setActiveVillage,
        apiKey,
        setApiKey,
        currentWorker,
        voiceModalOpen,
        setVoiceModalOpen,
        visionModalOpen,
        setVisionModalOpen,
        abdmModalOpen,
        setAbdmModalOpen,
        audioModalOpen,
        setAudioModalOpen,
        incentiveModalOpen,
        setIncentiveModalOpen,
        smsModalOpen,
        setSmsModalOpen,
        refreshTrigger,
        triggerRefresh
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
