import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Camera, AlertTriangle, ShieldAlert, Sparkles, CheckCircle2, RefreshCw, Eye } from 'lucide-react';

export const VisionScreeningModal: React.FC = () => {
  const { visionModalOpen, setVisionModalOpen } = useApp();
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<{
    pallorDetected: boolean;
    confidence: number;
    estimatedHb: string;
    lightingQuality: string;
    recommendation: string;
  } | null>(null);

  if (!visionModalOpen) return null;

  const handleRunScan = () => {
    setAnalyzing(true);
    setScanResult(null);

    setTimeout(() => {
      setAnalyzing(false);
      setScanResult({
        pallorDetected: true,
        confidence: 78,
        estimatedHb: '9.2 g/dL (Suspected Moderate Anemia)',
        lightingQuality: 'Good (Natural Ambient Daylight Detected)',
        recommendation: 'Flagged for PHC Sahiyya follow-up and clinical blood test confirmation (Sahli/Hemocue).'
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-xl p-5 sm:p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-950 border border-purple-800 text-purple-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Vision-Assisted Screening (Experimental Roadmap)</h3>
              <p className="text-xs text-slate-400">Conjunctiva / Nail-Bed Anemia Pallor Tool</p>
            </div>
          </div>
          <button
            onClick={() => setVisionModalOpen(false)}
            className="text-slate-400 hover:text-slate-200 text-base font-bold"
          >
            ✕
          </button>
        </div>

        {/* MANDATORY Clinical Disclaimer Banner */}
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-200 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>MANDATORY CLINICAL DISCLAIMER</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            This tool is strictly a <strong>"flag for follow-up," NEVER a diagnosis</strong>. Camera-based screening accuracy is heavily affected by lighting variance, lens calibration, and skin tone. This is an active research area, not a solved medical diagnostic.
          </p>
        </div>

        {/* Camera Scanner Viewfinder Simulation */}
        <div className="relative aspect-video rounded-2xl bg-slate-950 border-2 border-dashed border-slate-800 flex flex-col items-center justify-center p-4 overflow-hidden group">
          {scanResult ? (
            <div className="text-center space-y-2 z-10">
              <Eye className="w-12 h-12 text-purple-400 mx-auto animate-pulse" />
              <p className="text-xs text-slate-300 font-medium">Eye Conjunctiva Image Analyzed</p>
            </div>
          ) : (
            <div className="text-center space-y-2">
              <Camera className="w-10 h-10 text-slate-600 mx-auto group-hover:text-purple-400 transition" />
              <p className="text-xs text-slate-400 font-medium">Position patient's lower eye conjunctiva within frame</p>
              <span className="text-[10px] text-slate-500">Ensure bright, indirect natural sunlight</span>
            </div>
          )}
        </div>

        {/* Trigger Scan Button */}
        <div className="flex justify-center">
          <button
            onClick={handleRunScan}
            disabled={analyzing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{analyzing ? 'Analyzing Image Spectrometry...' : 'Run Vision Pallor Analysis'}</span>
          </button>
        </div>

        {/* Analysis Output */}
        {scanResult && (
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300">Image Spectrometry Analysis:</span>
              <span className="px-2.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 text-[11px] font-bold">
                Confidence: {scanResult.confidence}%
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Pallor Status:</span>
                <span className="text-amber-400 font-bold">PALLOR DETECTED</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Est. Hemoglobin Index:</span>
                <span className="text-purple-300 font-medium">{scanResult.estimatedHb}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Lighting Quality:</span>
                <span className="text-emerald-400">{scanResult.lightingQuality}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 text-[11px] mt-2">
                <strong>Follow-Up Recommendation:</strong> {scanResult.recommendation}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
