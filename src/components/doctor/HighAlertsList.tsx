import React, { useState, useEffect } from 'react';
import { db } from '../../db';
import type { Alert, Visit } from '../../types';
import { useApp } from '../../context/AppContext';
import { TriageBadge } from '../common/TriageBadge';
import { ShieldAlert, CheckCircle2, Clock, MapPin, AlertTriangle, Check } from 'lucide-react';

export const HighAlertsList: React.FC = () => {
  const { theme, refreshTrigger, triggerRefresh, setSmsModalOpen } = useApp();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [doctorNote, setDoctorNote] = useState<string>('');
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    loadAlerts();
  }, [refreshTrigger]);

  const loadAlerts = async () => {
    const aList = await db.alerts.toArray();
    setAlerts(aList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));

    const vList = await db.visits.toArray();
    setVisits(vList);
  };

  const handleAcknowledge = async (alertId: string) => {
    await db.alerts.update(alertId, {
      status: 'acknowledged',
      acknowledged_by: 'Dr. Sameer Deshpande (MD)',
      acknowledged_at: new Date().toISOString()
    });
    setAcknowledgingId(null);
    setDoctorNote('');
    triggerRefresh();
  };

  const pendingAlerts = alerts.filter((a) => a.status === 'pending');
  const acknowledgedAlerts = alerts.filter((a) => a.status === 'acknowledged');

  return (
    <div className="space-y-5">
      {/* Alert Banner Header */}
      <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md ${
        isLight ? 'bg-rose-50 border-rose-300 text-rose-950' : 'glass-panel border-red-900/60 bg-red-950/40 text-white'
      }`}>
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-rose-600 text-white pulse-red shadow-lg">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg tracking-tight">Emergency RED Triage Doctor Queue</h2>
            <p className="text-xs font-bold text-rose-800 dark:text-rose-300 mt-0.5">
              Instant critical alerts automatically routed to duty doctor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-extrabold shadow">
            {pendingAlerts.length} Action Required
          </span>

          <button
            onClick={() => setSmsModalOpen(true)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
              isLight ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 shadow-sm' : 'bg-slate-900 text-slate-200 border-slate-700'
            }`}
          >
            SMS Gateway Dispatch Logs
          </button>
        </div>
      </div>

      {/* Pending Critical Cases Queue */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Pending Critical Cases ({pendingAlerts.length})
        </h3>

        {pendingAlerts.length === 0 ? (
          <div className={`p-8 rounded-3xl text-center space-y-2 border shadow-sm ${
            isLight ? 'bg-white border-slate-200 text-slate-800' : 'glass-panel border-slate-800 text-white'
          }`}>
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-extrabold text-base">No Pending Critical Alerts</h4>
            <p className="text-xs font-bold text-slate-500">All HIGH triage cases have been acknowledged by the doctor team.</p>
          </div>
        ) : (
          pendingAlerts.map((alert) => {
            const matchingVisit = visits.find((v) => v.device_record_id === alert.device_record_id);

            return (
              <div key={alert.id} className={`p-6 rounded-3xl border space-y-4 shadow-lg transition-all ${
                isLight ? 'bg-white border-rose-300 shadow-rose-100' : 'glass-panel border-red-500/40'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-red-950 border border-rose-300 dark:border-red-800 flex items-center justify-center text-rose-800 dark:text-red-400 font-extrabold text-base">
                      {alert.patient_name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{alert.patient_name}</h4>
                        <TriageBadge level="HIGH" showSource={false} />
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 mt-0.5">
                        <span>{alert.patient_age} yrs</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-teal-700 dark:text-cyan-400 font-extrabold">
                          <MapPin className="w-3.5 h-3.5" /> {alert.village_name}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {new Date(alert.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
                    PENDING DOCTOR ACTION
                  </span>
                </div>

                {/* Patient Complaint & Flags */}
                <div className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}>
                  <div>
                    <span className="text-slate-600 dark:text-slate-400 font-bold">Chief Complaint:</span>
                    <p className="text-slate-900 dark:text-slate-100 font-extrabold text-sm mt-0.5">{alert.chief_complaint}</p>
                  </div>

                  {alert.high_risk_flags.length > 0 && (
                    <div>
                      <span className="text-rose-700 font-extrabold flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4 text-rose-600" /> Clinical Risk Flags:
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {alert.high_risk_flags.map((flag, idx) => (
                          <span key={idx} className="px-3 py-1 rounded-lg bg-rose-100 text-rose-950 border border-rose-300 font-extrabold text-xs">
                            {flag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchingVisit && (
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 italic pt-2 border-t border-slate-200 dark:border-slate-800">
                      Dictated Transcript: "{matchingVisit.raw_transcript}"
                    </p>
                  )}
                </div>

                {/* Doctor Response Action Box */}
                {acknowledgingId === alert.id ? (
                  <div className={`p-4 rounded-2xl border space-y-3 ${
                    isLight ? 'bg-teal-50 border-teal-300' : 'bg-slate-900 border-cyan-900'
                  }`}>
                    <label className="text-xs font-extrabold text-teal-900 dark:text-cyan-300">Doctor Consultation / Referral Instructions</label>
                    <textarea
                      value={doctorNote}
                      onChange={(e) => setDoctorNote(e.target.value)}
                      placeholder="e.g. Approved urgent ambulance dispatch to PHC. Administer sublingual nifedipine if BP > 160/100..."
                      className={`w-full p-3 rounded-xl border text-xs font-bold focus:outline-none focus:border-teal-600 ${
                        isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                      }`}
                      rows={2}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setAcknowledgingId(null)}
                        className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-extrabold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow"
                      >
                        <Check className="w-4 h-4" />
                        <span>Confirm Acknowledgment & Dispatch Alert</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => setAcknowledgingId(alert.id)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-extrabold text-xs shadow-lg transition active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Acknowledge & Provide Instructions</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Acknowledged History */}
      {acknowledgedAlerts.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-xs font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Recently Acknowledged Cases ({acknowledgedAlerts.length})
          </h3>

          <div className="space-y-2">
            {acknowledgedAlerts.map((alert) => (
              <div key={alert.id} className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900/60 border-slate-800 text-slate-200'
              }`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm">{alert.patient_name}</span>
                    <span className="text-xs font-bold text-slate-500">({alert.village_name})</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{alert.chief_complaint}</p>
                </div>

                <div className="text-right text-xs">
                  <span className="text-emerald-700 font-extrabold flex items-center gap-1 justify-end">
                    <CheckCircle2 className="w-4 h-4" /> Acknowledged
                  </span>
                  <span className="text-slate-500 font-semibold">{alert.acknowledged_by}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
