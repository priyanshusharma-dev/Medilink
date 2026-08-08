import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syncEngine, type SyncProgress } from '../../services/syncEngine';
import { RefreshCw, Database, ShieldCheck, CheckCircle } from 'lucide-react';

export const NetworkStatus: React.FC = () => {
  const { isOnline, theme, apiKey, refreshTrigger, triggerRefresh } = useApp();
  const [unsyncedCount, setUnsyncedCount] = useState<number>(0);
  const [syncState, setSyncState] = useState<SyncProgress>({
    total: 0,
    synced: 0,
    failed: 0,
    inProgress: false
  });
  const [lastSyncResult, setLastSyncResult] = useState<string | null>(null);

  const isLight = theme === 'light';

  const checkUnsynced = async () => {
    const count = await syncEngine.getUnsyncedCount();
    setUnsyncedCount(count);
  };

  useEffect(() => {
    checkUnsynced();
  }, [refreshTrigger, isOnline]);

  const handleManualSync = async () => {
    if (!isOnline) return;

    setLastSyncResult(null);
    const result = await syncEngine.syncQueue(isOnline, apiKey, (progress) => {
      setSyncState(progress);
    });

    setLastSyncResult(`Synced ${result.success} records via idempotent client key.`);
    await checkUnsynced();
    triggerRefresh();
  };

  return (
    <div className={`p-3.5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-3 text-xs shadow-sm transition-colors ${
      isLight ? 'bg-white border-slate-200 shadow-slate-200/60 text-slate-800' : 'glass-panel border-slate-800 text-slate-100'
    }`}>
      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className={`p-2.5 rounded-xl border ${
          isLight ? 'bg-teal-50 border-teal-200 text-teal-700' : 'bg-slate-900 border-slate-800 text-cyan-400'
        }`}>
          <Database className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm">IndexedDB Offline Storage:</span>
            {unsyncedCount > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-xs">
                {unsyncedCount} Unsynced
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold text-xs flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700" /> All Synced
              </span>
            )}
          </div>
          <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Device ID: <code className="font-bold text-teal-700">device_record_id</code> • RLS Security Active
          </p>
        </div>
      </div>

      {/* Sync Action & Progress */}
      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        {lastSyncResult && (
          <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-emerald-600" /> {lastSyncResult}
          </span>
        )}

        <button
          onClick={handleManualSync}
          disabled={!isOnline || syncState.inProgress || unsyncedCount === 0}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs transition shadow-sm ${
            !isOnline || unsyncedCount === 0
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300'
              : 'bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/20 active:scale-95'
          }`}
        >
          <RefreshCw className={`w-4 h-4 ${syncState.inProgress ? 'animate-spin' : ''}`} />
          <span>{syncState.inProgress ? 'Syncing...' : 'Sync Queue Now'}</span>
        </button>

        <div className={`hidden lg:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border ${
          isLight ? 'bg-slate-100 text-slate-700 border-slate-300' : 'bg-slate-900 text-slate-300 border-slate-800'
        }`}>
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Supabase RLS Protected</span>
        </div>
      </div>
    </div>
  );
};
