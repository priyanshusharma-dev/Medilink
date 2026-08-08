import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { speechService } from '../../services/speech';
import { parseTranscriptWithAI } from '../../services/aiEngine';
import { db } from '../../db';
import type { Patient, TriageResult } from '../../types';
import { Mic, MicOff, Sparkles, Cpu, AlertTriangle, Save, Info, CheckCircle2 } from 'lucide-react';
import { TriageBadge } from '../common/TriageBadge';

export const VoiceIntakeModal: React.FC = () => {
  const {
    voiceModalOpen,
    setVoiceModalOpen,
    theme,
    isOnline,
    apiKey,
    currentWorker,
    triggerRefresh
  } = useApp();
  const { language, t } = useLanguage();

  const isLight = theme === 'light';

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [newPatientName, setNewPatientName] = useState<string>('');
  const [newPatientAge, setNewPatientAge] = useState<number>(30);
  const [newPatientGender, setNewPatientGender] = useState<'Male' | 'Female' | 'Other'>('Female');

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [processing, setProcessing] = useState<boolean>(false);
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    if (voiceModalOpen) {
      loadPatients();
      setTranscript('');
      setTriageResult(null);
      setSpeechError(null);
    }
  }, [voiceModalOpen]);

  const loadPatients = async () => {
    const list = await db.patients.toArray();
    setPatients(list);
    if (list.length > 0) {
      setSelectedPatientId(list[0].id);
    }
  };

  const handleStartListening = async () => {
    setSpeechError(null);
    try {
      await speechService.startListening(language, {
        onTranscript: (text) => {
          setTranscript((prev) => (prev ? prev + ' ' + text : text));
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          setSpeechError(`Speech API Notice: ${err}. You can edit the dictation text below manually.`);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });
      setIsListening(true);
    } catch (e) {
      setSpeechError('Microphone or Speech API unavailable. Please type patient details text below.');
    }
  };

  const handleStopListening = async () => {
    await speechService.stopListening();
    setIsListening(false);
  };

  const handleSamplePrompt = (sampleText: string) => {
    setTranscript(sampleText);
    setSpeechError(null);
  };

  const handleRunTriage = async () => {
    if (!transcript.trim()) return;

    setProcessing(true);
    try {
      const result = await parseTranscriptWithAI(transcript, apiKey, isOnline);
      setTriageResult(result);
    } catch (err) {
      console.error('Triage error:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveVisit = async () => {
    if (!transcript.trim() || !triageResult) return;

    let patientId = selectedPatientId;
    let patientName = '';
    let patientAge = 30;
    let patientGender: 'Male' | 'Female' | 'Other' = 'Female';

    if (patientId === 'NEW' || patients.length === 0) {
      if (!newPatientName.trim()) {
        alert('Please enter patient name');
        return;
      }
      patientId = 'pat-' + Math.random().toString(36).substring(2, 9);
      patientName = newPatientName;
      patientAge = newPatientAge;
      patientGender = newPatientGender;

      await db.patients.add({
        id: patientId,
        name: patientName,
        age: patientAge,
        gender: patientGender,
        village_id: currentWorker.village_id,
        village_name: currentWorker.village_name,
        phone: '+91 98000 00000',
        created_by: currentWorker.id,
        created_at: new Date().toISOString()
      });
    } else {
      const existing = patients.find((p) => p.id === selectedPatientId);
      if (existing) {
        patientName = existing.name;
        patientAge = existing.age;
        patientGender = existing.gender;
      }
    }

    const deviceRecordId = 'dev-rec-' + Math.random().toString(36).substring(2, 12);
    const now = new Date().toISOString();

    // Save to IndexedDB first
    await db.visits.add({
      device_record_id: deviceRecordId,
      patient_id: patientId,
      patient_name: patientName,
      patient_age: patientAge,
      patient_gender: patientGender,
      worker_id: currentWorker.id,
      worker_name: currentWorker.name,
      village_id: currentWorker.village_id,
      village_name: currentWorker.village_name,
      raw_transcript: transcript,
      symptoms: triageResult.symptoms,
      triage_level: triageResult.triage_level,
      triage_source: triageResult.triage_source,
      geo_lat: 18.3512,
      geo_lng: 73.8504,
      synced: isOnline,
      synced_at: isOnline ? now : undefined,
      client_created_at: now,
      server_created_at: isOnline ? now : undefined
    });

    // If HIGH triage, create alert immediately
    if (triageResult.triage_level === 'HIGH') {
      await db.alerts.add({
        id: 'alt-' + Math.random().toString(36).substring(2, 9),
        visit_id: 'srv-' + deviceRecordId,
        device_record_id: deviceRecordId,
        patient_name: patientName,
        patient_age: patientAge,
        village_name: currentWorker.village_name,
        chief_complaint: triageResult.symptoms.chief_complaint,
        high_risk_flags: triageResult.symptoms.high_risk_flags,
        triage_level: 'HIGH',
        status: 'pending',
        created_at: now
      });
    }

    triggerRefresh();
    setVoiceModalOpen(false);
  };

  if (!voiceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className={`w-full max-w-2xl p-6 sm:p-7 rounded-3xl border shadow-2xl space-y-6 my-auto max-h-[92vh] overflow-y-auto ${
        isLight ? 'bg-white border-slate-300 text-slate-900' : 'glass-panel border-slate-700 text-white'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-teal-100 dark:bg-teal-950 border border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-400">
              <Mic className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="font-extrabold text-xl tracking-tight">Voice Dictation & AI Triage</h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">ASHA / ANM Patient Intake Console</p>
            </div>
          </div>
          <button
            onClick={() => setVoiceModalOpen(false)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xl font-bold p-2"
          >
            ✕
          </button>
        </div>

        {/* Disclaimer Banner */}
        <div className={`p-3.5 rounded-2xl border flex items-start gap-3 text-xs ${
          isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-900 border-slate-800 text-slate-300'
        }`}>
          <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-200">{t('cloudDisclaimer')}</p>
            <p className="text-xs">
              Triage Engine Mode:{' '}
              <strong className={isOnline ? 'text-emerald-700 font-extrabold' : 'text-amber-700 font-extrabold'}>
                {isOnline ? 'ONLINE (Groq AI Model)' : 'OFFLINE (Local Rule Fallback Engine)'}
              </strong>
            </p>
          </div>
        </div>

        {/* Select Patient */}
        <div className="space-y-2">
          <label className="text-sm font-extrabold text-slate-800 dark:text-slate-200">1. Select Patient (Mareeza ka Naam):</label>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className={`w-full px-4 py-3 rounded-2xl border text-sm font-bold focus:outline-none focus:border-teal-600 ${
              isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.age} yrs, {p.gender}) — {p.village_name}
              </option>
            ))}
            <option value="NEW">+ Register New Patient</option>
          </select>

          {selectedPatientId === 'NEW' && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                placeholder="Patient Name"
                value={newPatientName}
                onChange={(e) => setNewPatientName(e.target.value)}
                className="col-span-2 px-3 py-2.5 rounded-xl border text-xs font-bold"
              />
              <input
                type="number"
                placeholder="Age"
                value={newPatientAge}
                onChange={(e) => setNewPatientAge(Number(e.target.value))}
                className="px-3 py-2.5 rounded-xl border text-xs font-bold"
              />
            </div>
          )}
        </div>

        {/* Sample Dictation Prompts - Big Easy Touch Buttons */}
        <div className="space-y-2">
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-400">Sample Prompts (Ek Click mein Test Karein):</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSamplePrompt('Reshma, 36 saal, pregnancy ke 7th month me severe headache aur saas lene me takleef hai. Leg swelling bhi hai.')}
              className="px-3 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-950 font-bold text-xs transition text-left"
            >
              🔴 High Risk (Pregnancy Dyspnea)
            </button>

            <button
              onClick={() => handleSamplePrompt('Pooja, 26 saal, persistent cough for 15 days with night sweats and fever.')}
              className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-bold text-xs transition text-left"
            >
              🟡 Medium Risk (TB Suspect)
            </button>

            <button
              onClick={() => handleSamplePrompt('Ramesh Patil, 52 saal, halka bukhaar aur gale me kharaash do din se.')}
              className="px-3 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 font-bold text-xs transition text-left"
            >
              🟢 Low Risk (Mild Cold)
            </button>
          </div>
        </div>

        {/* Big Mic Button & Transcript Box */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-800 dark:text-slate-200">2. Speak Patient Notes (Bolein aur Likhayein):</label>
            <button
              onClick={isListening ? handleStopListening : handleStartListening}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-sm shadow-xl transition active:scale-95 ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                  : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 animate-bounce" />}
              <span>{isListening ? 'Stop Recording' : 'Dabaayein aur Bolein (Tap & Speak)'}</span>
            </button>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            placeholder="Mareeza ki bimari bolen (e.g. 'Sunita, 34 saal, bukhaar 3 din se hai aur saas lene me takleef hai')..."
            className={`w-full p-4 rounded-2xl border text-sm font-semibold focus:outline-none focus:border-teal-600 leading-relaxed ${
              isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
            }`}
          />

          {speechError && (
            <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 font-bold">
              {speechError}
            </p>
          )}
        </div>

        {/* Triage Trigger Button */}
        <div className="flex justify-end pt-1">
          <button
            onClick={handleRunTriage}
            disabled={!transcript.trim() || processing}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-extrabold text-sm shadow-lg transition active:scale-95 disabled:opacity-50"
          >
            {isOnline ? <Sparkles className="w-5 h-5 text-yellow-300" /> : <Cpu className="w-5 h-5 text-slate-300" />}
            <span>{processing ? 'Processing Triage...' : isOnline ? 'Run AI Triage (Groq)' : 'Run Offline Triage (Rule Engine)'}</span>
          </button>
        </div>

        {/* Structured Triage Output Display */}
        {triageResult && (
          <div className={`p-5 rounded-2xl border space-y-4 shadow-md ${
            isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-900 border-slate-700'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">Triage Result:</span>
              <TriageBadge level={triageResult.triage_level} source={triageResult.triage_source} />
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-slate-600 dark:text-slate-400 font-bold">Chief Complaint:</span>
                <p className="font-extrabold text-slate-900 dark:text-white mt-1">{triageResult.symptoms.chief_complaint}</p>
              </div>

              {triageResult.symptoms.high_risk_flags.length > 0 && (
                <div>
                  <span className="text-rose-700 font-extrabold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-rose-600" /> High Risk Flags:
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {triageResult.symptoms.high_risk_flags.map((flag, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-lg bg-rose-100 text-rose-950 border border-rose-300 font-extrabold text-xs">
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="text-slate-600 dark:text-slate-400 font-bold">Doctor Guidance:</span>
                <p className="text-teal-900 dark:text-cyan-300 font-bold mt-1 bg-teal-50 dark:bg-cyan-950/40 p-3 rounded-xl border border-teal-200 dark:border-cyan-900">
                  {triageResult.symptoms.recommended_action}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveVisit}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg transition active:scale-95"
              >
                <Save className="w-5 h-5" />
                <span>Save Patient Visit Record</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
