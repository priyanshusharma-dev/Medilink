import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { QrCode, AlertTriangle, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const AbdmScannerModal: React.FC = () => {
  const { abdmModalOpen, setAbdmModalOpen } = useApp();
  const [mockAbhaInput, setMockAbhaInput] = useState<string>('91-2304-5891-1029');
  const [verifiedPatient, setVerifiedPatient] = useState<{
    name: string;
    abhaAddress: string;
    gender: string;
    dob: string;
  } | null>(null);

  if (!abdmModalOpen) return null;

  const handleVerify = () => {
    setVerifiedPatient({
      name: 'Sunita Sharma',
      abhaAddress: 'sunita.sharma@abha',
      gender: 'Female',
      dob: '12-08-1990'
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-xl p-5 sm:p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Government ABDM / eSanjeevani Interoperability</h3>
              <p className="text-xs text-slate-400">ABHA (Ayushman Bharat Health Account) Linkage Readiness</p>
            </div>
          </div>
          <button
            onClick={() => setAbdmModalOpen(false)}
            className="text-slate-400 hover:text-slate-200 text-base font-bold"
          >
            ✕
          </button>
        </div>

        {/* HONEST PITCH POSITIONING DISCLAIMER */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>CREDIBILITY & ARCHITECTURAL COMPLIANCE</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">
            MediLink is <strong>"designed to interoperate with ABHA IDs,"</strong> currently scoped as a Phase 2 partnership goal. Formal integration requires empanelment with the National Health Authority (NHA) & sandbox audit verification.
          </p>
        </div>

        {/* Mock QR Scanner / ABHA Input */}
        <div className="space-y-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
          <label className="text-xs font-semibold text-slate-200">Verify ABHA Health ID Number</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={mockAbhaInput}
              onChange={(e) => setMockAbhaInput(e.target.value)}
              placeholder="14-digit ABHA Number..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-emerald-500 font-mono"
            />
            <button
              onClick={handleVerify}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow transition"
            >
              Verify ABHA
            </button>
          </div>
        </div>

        {verifiedPatient && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/80 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>NHA Sandbox Response: ABHA Active & Verified</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
              <div>Name: <strong className="text-white">{verifiedPatient.name}</strong></div>
              <div>ABHA Address: <strong className="text-emerald-300">{verifiedPatient.abhaAddress}</strong></div>
              <div>Gender: <strong className="text-white">{verifiedPatient.gender}</strong></div>
              <div>DOB: <strong className="text-white">{verifiedPatient.dob}</strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
