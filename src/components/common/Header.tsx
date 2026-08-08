import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import type { Language } from '../../types';
import {
  Stethoscope,
  Wifi,
  WifiOff,
  Globe,
  Key,
  Mic,
  UserCheck,
  Building2,
  BarChart3,
  Sparkles,
  Award,
  Volume2,
  Camera,
  QrCode,
  SmartphoneNfc,
  Sun,
  Moon,
  Type
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    role,
    setRole,
    theme,
    toggleTheme,
    fontSize,
    toggleFontSize,
    isOnline,
    toggleOnline,
    apiKey,
    setApiKey,
    setVoiceModalOpen,
    setVisionModalOpen,
    setAbdmModalOpen,
    setAudioModalOpen,
    setIncentiveModalOpen,
    setSmsModalOpen
  } = useApp();

  const { language, setLanguage, t } = useLanguage();
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState(apiKey);

  const isLight = theme === 'light';

  const handleSaveKey = () => {
    setApiKey(keyInput);
    setShowKeyModal(false);
  };

  return (
    <header className={`sticky top-0 z-40 px-4 py-3 border-b shadow-sm transition-colors ${
      isLight ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'glass-panel border-slate-800/80'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Brand & Tagline */}
        <div className="flex items-center justify-between w-full lg:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 via-emerald-600 to-cyan-600 flex items-center justify-center shadow-md shadow-teal-500/20">
              <Stethoscope className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`font-black text-2xl tracking-tight leading-none ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  MediLink <span className="text-teal-600 font-black text-xs px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 shadow-xs">AI</span>
                </h1>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-black border ${
                  isLight ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}>
                  ASHA / ANM Assistant
                </span>
              </div>
              <p className={`text-xs mt-1 font-bold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {t('tagline')}
              </p>
            </div>
          </div>

          {/* Mobile Big Voice Button */}
          {role === 'worker' && (
            <button
              onClick={() => setVoiceModalOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-600 text-white font-black text-sm shadow-md active:scale-95 transition-transform"
            >
              <Mic className="w-5 h-5" />
              <span>Bolein (Speak)</span>
            </button>
          )}
        </div>

        {/* Role Selector Tabs - Large Accessible Buttons */}
        <div className={`flex items-center p-1.5 rounded-2xl border w-full lg:w-auto justify-center ${
          isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900/90 border-slate-800'
        }`}>
          <button
            onClick={() => setRole('worker')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              role === 'worker'
                ? 'bg-teal-600 text-white shadow-md border border-teal-500'
                : isLight ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Worker (ASHA)</span>
          </button>

          <button
            onClick={() => setRole('doctor')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              role === 'doctor'
                ? 'bg-teal-600 text-white shadow-md border border-teal-500'
                : isLight ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Doctor View</span>
          </button>

          <button
            onClick={() => setRole('supervisor')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              role === 'supervisor'
                ? 'bg-teal-600 text-white shadow-md border border-teal-500'
                : isLight ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Supervisor</span>
          </button>
        </div>

        {/* Controls & Quick Action Tools */}
        <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto justify-end">
          {/* Quick Tools */}
          {role === 'worker' && (
            <>
              <button
                onClick={() => setAudioModalOpen(true)}
                title="Vetted Multi-Lingual Audio Advice"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-extrabold text-xs border transition ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                <Volume2 className="w-4 h-4 text-teal-600" />
                <span className="hidden sm:inline">Audio Guide</span>
              </button>

              <button
                onClick={() => setIncentiveModalOpen(true)}
                title="Micro-Incentive Claims Tracker"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-extrabold text-xs border transition ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                <Award className="w-4 h-4 text-amber-600" />
                <span className="hidden sm:inline">Claims</span>
              </button>

              <button
                onClick={() => setVisionModalOpen(true)}
                title="Vision Screening"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-extrabold text-xs border transition ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                <Camera className="w-4 h-4 text-purple-600" />
                <span className="hidden sm:inline">Vision Screen</span>
              </button>
            </>
          )}

          {/* Font Size Accessibility Scaler Button */}
          <button
            onClick={toggleFontSize}
            className={`flex items-center gap-1 px-3 py-2 rounded-xl font-black text-xs border transition ${
              fontSize === 'large'
                ? 'bg-teal-100 text-teal-900 border-teal-300'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
            title="Toggle Accessibility Font Size (Large / Normal)"
          >
            <Type className="w-4 h-4 text-teal-600" />
            <span>{fontSize === 'large' ? 'Text Size: Big' : 'Text Size: Normal'}</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-black text-xs border transition ${
              isLight
                ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Light / Dark Theme"
          >
            {isLight ? <Sun className="w-4 h-4 text-amber-600" /> : <Moon className="w-4 h-4 text-purple-400" />}
            <span className="hidden sm:inline">{isLight ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Network Simulator Toggle */}
          <button
            onClick={toggleOnline}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border transition ${
              isOnline
                ? isLight
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-400 hover:bg-emerald-200'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-500'
                : 'bg-amber-500 text-white border-amber-600'
            }`}
            title="Click to toggle network state simulation (Online / Offline)"
          >
            {isOnline ? <Wifi className="w-4 h-4 text-emerald-700" /> : <WifiOff className="w-4 h-4 text-white" />}
            <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
          </button>

          {/* Language Selector */}
          <div className={`flex items-center rounded-xl border px-2.5 py-1.5 ${
            isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'
          }`}>
            <Globe className="w-4 h-4 text-slate-500 mr-1.5" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className={`bg-transparent text-xs font-black focus:outline-none cursor-pointer ${
                isLight ? 'text-slate-900' : 'text-slate-200'
              }`}
            >
              <option value="en">EN (English)</option>
              <option value="hi">HI (हिंदी)</option>
              <option value="mr">MR (मराठी)</option>
            </select>
          </div>

          {/* Primary Voice Action (Desktop Worker) */}
          {role === 'worker' && (
            <button
              onClick={() => setVoiceModalOpen(true)}
              className="hidden lg:flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs shadow-md transition active:scale-95"
            >
              <Mic className="w-4 h-4" />
              <span>{t('speakNotes')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Groq API Key Popover Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-300 shadow-2xl space-y-4 max-w-md w-full text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="font-extrabold text-slate-900">Groq AI Settings</h3>
              </div>
              <button onClick={() => setShowKeyModal(false)} className="text-slate-500 hover:text-slate-800 text-lg font-bold">✕</button>
            </div>
            <p className="text-xs font-bold text-slate-600 leading-relaxed">
              MediLink uses Groq Llama 3 for sub-second AI triage. If unconfigured, local AI simulation will process dictations automatically.
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="gsk_..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:outline-none focus:border-teal-600"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowKeyModal(false)} className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-black">Cancel</button>
              <button onClick={handleSaveKey} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-black">Save Settings</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
