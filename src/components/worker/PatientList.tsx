import React, { useState, useEffect } from 'react';
import { db } from '../../db';
import type { Patient, Visit } from '../../types';
import { useApp } from '../../context/AppContext';
import { TriageBadge } from '../common/TriageBadge';
import { Search, MapPin, Phone, Mic, FileText, QrCode, Sparkles, UserCheck, HeartPulse } from 'lucide-react';

export const PatientList: React.FC = () => {
  const { activeVillage, setActiveVillage, setVoiceModalOpen, theme, refreshTrigger, setAbdmModalOpen } = useApp();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPatientForHistory, setSelectedPatientForHistory] = useState<Patient | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    loadData();
  }, [refreshTrigger, activeVillage]);

  const loadData = async () => {
    let pList = await db.patients.toArray();
    if (activeVillage !== 'All') {
      pList = pList.filter((p) => p.village_name === activeVillage);
    }
    setPatients(pList);

    const vList = await db.visits.toArray();
    setVisits(vList);
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm) ||
      (p.abha_id && p.abha_id.includes(searchTerm))
  );

  const getLatestVisit = (patientId: string): Visit | undefined => {
    const patientVisits = visits.filter((v) => v.patient_id === patientId);
    if (patientVisits.length === 0) return undefined;
    return patientVisits.sort(
      (a, b) => new Date(b.client_created_at).getTime() - new Date(a.client_created_at).getTime()
    )[0];
  };

  return (
    <div className="space-y-5">
      {/* Warm Frontline Greeting Banner */}
      <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${
        isLight
          ? 'bg-gradient-to-r from-teal-50 via-emerald-50 to-cyan-50 border-teal-200 text-teal-950'
          : 'glass-panel border-cyan-900/40 bg-cyan-950/20 text-white'
      }`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-black shadow-lg shadow-teal-600/30">
            <HeartPulse className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight">Namaste Priya ji! 👋</h2>
            <p className="text-xs font-bold text-teal-800 dark:text-slate-300 mt-0.5">
              Door-to-door patient voice dictation console • Selective Village Filter & IndexedDB Sync
            </p>
          </div>
        </div>

        <button
          onClick={() => setVoiceModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-black text-sm shadow-xl shadow-teal-600/30 transition active:scale-95 mic-wave"
        >
          <Mic className="w-5 h-5 animate-bounce" />
          <span>+ Speak Patient Dictation (Aawaz se Likhayein)</span>
        </button>
      </div>

      {/* Search & Village Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 ${
            isLight ? 'text-slate-500' : 'text-slate-400'
          }`} />
          <input
            type="text"
            placeholder="Search mareeza (patient name, phone)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-11 pr-4 py-3 rounded-2xl border text-sm font-black focus:outline-none focus:border-teal-600 ${
              isLight ? 'bg-white border-slate-300 text-slate-900 shadow-sm' : 'bg-slate-900 border-slate-800 text-slate-200'
            }`}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-black text-slate-700 dark:text-slate-300">Gaon (Village):</span>
          <select
            value={activeVillage}
            onChange={(e) => setActiveVillage(e.target.value)}
            className={`px-4 py-3 rounded-2xl border text-xs font-black focus:outline-none focus:border-teal-600 ${
              isLight ? 'bg-white border-slate-300 text-slate-900 shadow-sm' : 'bg-slate-900 border-slate-800 text-slate-200'
            }`}
          >
            <option value="All">All Villages (Sabhi Gaon)</option>
            <option value="Khed Shivapur">Khed Shivapur</option>
            <option value="Saswad Rural">Saswad Rural</option>
          </select>
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPatients.map((patient) => {
          const latestVisit = getLatestVisit(patient.id);

          return (
            <div key={patient.id} className={`p-5 rounded-3xl border transition-all ${
              isLight
                ? 'bg-white border-slate-300 shadow-md shadow-slate-200/80 hover:border-teal-600 hover:shadow-lg'
                : 'glass-panel-interactive border-slate-800'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-teal-100 to-emerald-100 dark:from-slate-800 dark:to-slate-900 border border-teal-300 dark:border-slate-700 flex items-center justify-center text-teal-800 dark:text-cyan-400 font-black text-lg shadow-inner">
                    {patient.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-slate-900 dark:text-white leading-snug">{patient.name}</h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 mt-0.5">
                      <span>{patient.age} yrs • {patient.gender}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-teal-700 dark:text-cyan-400 font-black">
                        <MapPin className="w-3.5 h-3.5" /> {patient.village_name}
                      </span>
                    </div>
                  </div>
                </div>

                {latestVisit ? (
                  <TriageBadge level={latestVisit.triage_level} source={latestVisit.triage_source} />
                ) : (
                  <span className="text-xs text-slate-500 font-extrabold px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300">
                    No visits
                  </span>
                )}
              </div>

              {/* Patient Phone & ABHA */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold pt-3.5">
                <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/80 px-3 py-1 rounded-xl border border-slate-300 dark:border-slate-800">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{patient.phone}</span>
                </div>

                {patient.abha_id ? (
                  <button
                    onClick={() => setAbdmModalOpen(true)}
                    className="flex items-center gap-1.5 text-emerald-900 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/40 px-3 py-1 rounded-xl border border-emerald-300 dark:border-emerald-900/60 font-black hover:bg-emerald-200 transition"
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                    <span>ABHA: {patient.abha_id}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setAbdmModalOpen(true)}
                    className="text-teal-700 dark:text-teal-400 text-xs font-black hover:underline"
                  >
                    + Link ABHA ID
                  </button>
                )}
              </div>

              {/* Latest Visit Note */}
              {latestVisit && (
                <div className={`p-3.5 rounded-2xl border text-xs space-y-1.5 mt-3.5 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'
                }`}>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-black text-slate-900 dark:text-slate-200">Latest Intake Note:</span>
                    <span className="font-extrabold">{new Date(latestVisit.client_created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-300 text-xs font-bold line-clamp-2 italic">
                    "{latestVisit.raw_transcript}"
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => setSelectedPatientForHistory(patient)}
                  className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-teal-700 dark:text-slate-400 dark:hover:text-cyan-300 font-black transition"
                >
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span>Medical History (Bimari Record)</span>
                </button>

                <button
                  onClick={() => setVoiceModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs shadow-md transition active:scale-95"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record Visit</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Patient History Timeline Modal */}
      {selectedPatientForHistory && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-xl p-6 rounded-3xl border shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto ${
            isLight ? 'bg-white border-slate-300 text-slate-900' : 'glass-panel border-slate-700 text-white'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-xl">{selectedPatientForHistory.name}</h3>
                <p className="text-xs font-extrabold text-slate-500 mt-0.5">
                  {selectedPatientForHistory.age} yrs • {selectedPatientForHistory.gender} • {selectedPatientForHistory.village_name}
                </p>
              </div>
              <button
                onClick={() => setSelectedPatientForHistory(null)}
                className="text-slate-500 hover:text-slate-800 text-lg font-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">Visit History Log</h4>
              {visits
                .filter((v) => v.patient_id === selectedPatientForHistory.id)
                .map((v) => (
                  <div key={v.device_record_id} className={`p-4 rounded-2xl border space-y-2 text-xs ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <TriageBadge level={v.triage_level} source={v.triage_source} />
                      <span className="text-xs font-bold text-slate-500">
                        {new Date(v.client_created_at).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-sm text-slate-900 dark:text-slate-100 font-black">"{v.raw_transcript}"</p>

                    <div className="text-xs font-extrabold text-teal-900 dark:text-cyan-300 bg-teal-50 dark:bg-cyan-950/40 p-3 rounded-xl border border-teal-200 dark:border-cyan-900">
                      <strong>Action:</strong> {v.symptoms.recommended_action}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
