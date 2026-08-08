import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { db } from '../../db';
import { IncentiveClaim } from '../../types';
import { Award, CheckCircle2, DollarSign, Calendar, FileCheck, Info } from 'lucide-react';

export const IncentiveTrackerModal: React.FC = () => {
  const { incentiveModalOpen, setIncentiveModalOpen } = useApp();
  const [incentives, setIncentives] = useState<IncentiveClaim[]>([]);

  useEffect(() => {
    if (incentiveModalOpen) {
      loadIncentives();
    }
  }, [incentiveModalOpen]);

  const loadIncentives = async () => {
    const list = await db.incentives.toArray();
    setIncentives(list);
  };

  if (!incentiveModalOpen) return null;

  const totalEarned = incentives.reduce((sum, item) => sum + item.amount_inr, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-xl p-5 sm:p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-950 border border-amber-800 text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">ASHA Micro-Incentive Auto-Claim Tracker</h3>
              <p className="text-xs text-slate-400">Auto-calculated from geo-tagged visit records</p>
            </div>
          </div>
          <button
            onClick={() => setIncentiveModalOpen(false)}
            className="text-slate-400 hover:text-slate-200 text-base font-bold"
          >
            ✕
          </button>
        </div>

        {/* Total Earnings Summary Card */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/80 to-slate-900 border border-amber-800/60 flex items-center justify-between">
          <div>
            <span className="text-xs text-amber-300 font-medium">Estimated Monthly Incentive Earnings</span>
            <p className="text-2xl font-black text-amber-400 mt-0.5">₹{totalEarned} INR</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Auto-mapped to Ministry of Health ASHA Claim Forms
            </p>
          </div>
          <div className="p-3 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
            <Award className="w-7 h-7" />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-[11px]">
            Geo-tagged visit logs automatically pre-fill government incentive claim categories (ANC ₹300, Immunization ₹150, High-Risk Referral ₹500), saving workers up to 4 hours of weekly paperwork.
          </p>
        </div>

        {/* Claim Items Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-slate-300">Generated Claim Records</h4>
          <div className="space-y-2">
            {incentives.map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{item.category}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-medium">
                      ₹{item.amount_inr} INR
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Patient: {item.patient_name} • Date: {item.date}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-emerald-400 text-[11px] font-medium bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-900/60">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
