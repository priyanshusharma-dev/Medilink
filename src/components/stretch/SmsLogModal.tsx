import React from 'react';
import { useApp } from '../../context/AppContext';
import { SmartphoneNfc, Send, ShieldAlert, CheckCircle2, Info } from 'lucide-react';

export const SmsLogModal: React.FC = () => {
  const { smsModalOpen, setSmsModalOpen } = useApp();

  if (!smsModalOpen) return null;

  const mockSmsLogs = [
    {
      id: 'sms-01',
      to: '+91 98220 99881 (Dr. Deshpande)',
      patient: 'Sunita Sharma (34y, Khed Shivapur)',
      message: 'CRITICAL ALERT [MediLink]: HIGH Triage Flagged! Patient Sunita Sharma - Severe headache & leg edema during 3rd trimester pregnancy. Immediate review required at http://medilink.phc/v1',
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      status: 'DELIVERED (Twilio Gateway)'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-xl p-5 sm:p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-950 border border-red-800 text-red-400">
              <SmartphoneNfc className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">SMS Alert Gateway Dispatch Log</h3>
              <p className="text-xs text-slate-400">Emergency Doctor SMS Fallback Channel</p>
            </div>
          </div>
          <button
            onClick={() => setSmsModalOpen(false)}
            className="text-slate-400 hover:text-slate-200 text-base font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            Instant alert delivery is guaranteed even when the doctor's smartphone app is closed or offline by triggering a parallel SMS Gateway dispatch to duty doctor phones.
          </p>
        </div>

        <div className="space-y-3">
          {mockSmsLogs.map((log) => (
            <div key={log.id} className="p-4 rounded-xl bg-slate-950 border border-red-900/50 space-y-2 text-xs">
              <div className="flex items-center justify-between text-red-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  To: {log.to}
                </span>
                <span className="text-[11px] text-slate-400">{log.timestamp}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px] leading-relaxed">
                "{log.message}"
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-400">Patient: {log.patient}</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {log.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
