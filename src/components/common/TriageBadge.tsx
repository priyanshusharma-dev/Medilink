import React from 'react';
import type { TriageLevel, TriageSource } from '../../types';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, CheckCircle2, ShieldAlert, Cpu, Sparkles } from 'lucide-react';

interface Props {
  level: TriageLevel;
  source?: TriageSource;
  showSource?: boolean;
}

export const TriageBadge: React.FC<Props> = ({ level, source, showSource = true }) => {
  const { theme } = useApp();
  const isLight = theme === 'light';

  const getBadgeStyle = () => {
    switch (level) {
      case 'HIGH':
        return isLight
          ? 'bg-rose-100 text-rose-950 border-rose-400 font-extrabold shadow-xs'
          : 'bg-red-950/80 text-red-300 border-red-500/50 font-semibold';
      case 'MEDIUM':
        return isLight
          ? 'bg-amber-100 text-amber-950 border-amber-400 font-bold'
          : 'bg-amber-950/80 text-amber-300 border-amber-500/50 font-medium';
      case 'LOW':
        return isLight
          ? 'bg-emerald-100 text-emerald-950 border-emerald-400 font-bold'
          : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 font-normal';
    }
  };

  const getIcon = () => {
    switch (level) {
      case 'HIGH':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'MEDIUM':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'LOW':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs tracking-wide shadow-xs ${getBadgeStyle()}`}>
        {getIcon()}
        <span>{level} TRIAGE</span>
      </span>

      {showSource && source && (
        <span
          title={source === 'ai' ? 'Classified by Groq Llama 3 AI' : 'Classified by Local Rule Engine (Offline)'}
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
            source === 'ai'
              ? isLight ? 'bg-purple-100 text-purple-900 border-purple-300' : 'bg-purple-950/60 text-purple-300 border-purple-500/40'
              : isLight ? 'bg-slate-200 text-slate-800 border-slate-400' : 'bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          {source === 'ai' ? <Sparkles className="w-3 h-3 text-purple-600" /> : <Cpu className="w-3 h-3 text-slate-500" />}
          <span className="uppercase">{source}</span>
        </span>
      )}
    </div>
  );
};
