import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/common/Header';
import { NetworkStatus } from './components/common/NetworkStatus';
import { PatientList } from './components/worker/PatientList';
import { VoiceIntakeModal } from './components/worker/VoiceIntakeModal';
import { HighAlertsList } from './components/doctor/HighAlertsList';
import { AnalyticsDashboard } from './components/supervisor/AnalyticsDashboard';
import { IncentiveTrackerModal } from './components/stretch/IncentiveTrackerModal';
import { AudioGuidanceModal } from './components/stretch/AudioGuidanceModal';
import { VisionScreeningModal } from './components/stretch/VisionScreeningModal';
import { AbdmScannerModal } from './components/stretch/AbdmScannerModal';
import { SmsLogModal } from './components/stretch/SmsLogModal';
import { ShieldCheck, Cpu, Stethoscope } from 'lucide-react';

const AppContent: React.FC = () => {
  const { role, theme } = useApp();

  const isLight = theme === 'light';

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      isLight ? 'theme-light' : 'theme-dark'
    }`}>
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Network & IndexedDB Sync Bar */}
        <NetworkStatus />

        {/* Dynamic View by Role */}
        {role === 'worker' && (
          <div className="space-y-5">
            <PatientList />
          </div>
        )}

        {role === 'doctor' && (
          <div className="space-y-5">
            <HighAlertsList />
          </div>
        )}

        {role === 'supervisor' && (
          <div className="space-y-5">
            <AnalyticsDashboard />
          </div>
        )}
      </main>

      {/* Global Stretch Feature Modals */}
      <VoiceIntakeModal />
      <IncentiveTrackerModal />
      <AudioGuidanceModal />
      <VisionScreeningModal />
      <AbdmScannerModal />
      <SmsLogModal />

      {/* Footer */}
      <footer className={`border-t py-4 px-4 text-center text-xs font-bold transition-colors mt-10 ${
        isLight ? 'bg-white border-slate-200 text-slate-600 shadow-inner' : 'glass-panel border-slate-800/80 text-slate-400'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-teal-600" />
            <span className="font-black text-slate-900 dark:text-slate-200">MediLink Healthcare AI</span>
            <span>— Empowering 1.04 Million Frontline Health Workers</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-black text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> DPDP Act Aligned
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Cpu className="w-4 h-4 text-teal-600" /> Offline Rule Fallback
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AppProvider>
  );
}
