import React, { createContext, useContext, useState } from 'react';
import { Language } from '../types';

interface Dictionary {
  [key: string]: {
    en: string;
    hi: string;
    mr: string;
  };
}

export const translations: Dictionary = {
  appName: {
    en: 'MediLink AI',
    hi: 'मेडीलिंक एआई',
    mr: 'मेडीलिंक एआय'
  },
  tagline: {
    en: 'Frontline Healthcare Copilot',
    hi: 'आशा/एएनएम स्वास्थ्य सहयोगी',
    mr: 'आशा/एएनएम आरोग्य सहाय्यक'
  },
  roleWorker: {
    en: 'ASHA / ANM Worker',
    hi: 'आशा / एएनएम कार्यकर्ता',
    mr: 'आशा / एएनएम कार्यकर्त्या'
  },
  roleDoctor: {
    en: 'On-Duty Doctor',
    hi: 'ऑन-ड्यूटी डॉक्टर',
    mr: 'ऑन-ड्यूटी डॉक्टर'
  },
  roleSupervisor: {
    en: 'Health Supervisor',
    hi: 'स्वास्थ्य पर्यवेक्षक',
    mr: 'आरोग्य पर्यवेक्षक'
  },
  speakNotes: {
    en: 'Speak Patient Visit Notes',
    hi: 'मरीज़ की समस्या बोलकर बताएं',
    mr: 'रुग्णाची माहिती बोला'
  },
  startRecording: {
    en: 'Tap & Speak',
    hi: 'माइक दबाएं और बोलें',
    mr: 'माईक दाबा आणि बोला'
  },
  stopRecording: {
    en: 'Stop Recording',
    hi: 'रिकॉर्डिंग बंद करें',
    mr: 'रेकॉर्डिंग थांबवा'
  },
  triageHigh: {
    en: 'HIGH (CRITICAL)',
    hi: 'उच्च (गंभीर)',
    mr: 'गंभीर (तात्काळ)'
  },
  triageMedium: {
    en: 'MEDIUM (CONSULT)',
    hi: 'मध्यम (डॉक्टर से परामर्श)',
    mr: 'मध्यम (सल्ला आवश्यक)'
  },
  triageLow: {
    en: 'LOW (MONITOR)',
    hi: 'सामान्य (घर पर निगरानी)',
    mr: 'सामान्य (घरगुती काळजी)'
  },
  offlineMode: {
    en: 'OFFLINE (Rule Engine Active)',
    hi: 'ऑफ़लाइन (स्थानीय नियम सक्रिय)',
    mr: 'ऑफलाईन (स्थानिक नियम सक्रिय)'
  },
  onlineMode: {
    en: 'ONLINE (Groq AI Active)',
    hi: 'ऑनलाइन (ग्रॉक एआई सक्रिय)',
    mr: 'ऑनलाईन (ग्रॉक एआय सक्रिय)'
  },
  patients: {
    en: 'Patients',
    hi: 'मरीज़',
    mr: 'रुग्ण'
  },
  alerts: {
    en: 'Urgent Alerts',
    hi: 'आपत्कालीन अलर्ट',
    mr: 'तात्काळ अलर्ट'
  },
  analytics: {
    en: 'Analytics Dashboard',
    hi: 'विश्लेषण डैशबोर्ड',
    mr: 'विश्लेषण डॅशबोर्ड'
  },
  syncStatus: {
    en: 'Sync Queue',
    hi: 'सिंक स्थिति',
    mr: 'सिंक स्थिती'
  },
  cloudDisclaimer: {
    en: 'Web Speech API uses browser cloud service for transcription. Offline text fallback is available below.',
    hi: 'वेब स्पीच एपीआई वॉयस के लिए क्लाउड का उपयोग करता है। ऑफ़लाइन टेक्स्ट संपादन नीचे उपलब्ध है।',
    mr: 'वेब स्पीच एपीआई व्हॉईससाठी क्लाऊड वापरते. ऑफलाईन मजकूर संपादन खाली उपलब्ध आहे.'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    if (translations[key] && translations[key][language]) {
      return translations[key][language];
    }
    return translations[key]?.en || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
