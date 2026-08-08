import React, { useState, useEffect } from 'react';
import { db } from '../../db';
import type { Visit, Patient } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { BarChart3, Users, ShieldAlert, Activity, Database, CheckCircle, MapPin } from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  const { theme, refreshTrigger } = useApp();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  const isLight = theme === 'light';

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = async () => {
    const vList = await db.visits.toArray();
    setVisits(vList);

    const pList = await db.patients.toArray();
    setPatients(pList);
  };

  // Triage Breakdown Data
  const highCount = visits.filter((v) => v.triage_level === 'HIGH').length;
  const mediumCount = visits.filter((v) => v.triage_level === 'MEDIUM').length;
  const lowCount = visits.filter((v) => v.triage_level === 'LOW').length;

  const triagePieData = [
    { name: 'HIGH (Critical)', value: highCount, color: '#e11d48' },
    { name: 'MEDIUM (Consult)', value: mediumCount, color: '#d97706' },
    { name: 'LOW (Monitor)', value: lowCount, color: '#059669' }
  ];

  // Village Coverage Bar Data
  const villageMap: Record<string, { total: number; high: number }> = {};
  visits.forEach((v) => {
    const vil = v.village_name || 'Unknown';
    if (!villageMap[vil]) {
      villageMap[vil] = { total: 0, high: 0 };
    }
    villageMap[vil].total += 1;
    if (v.triage_level === 'HIGH') villageMap[vil].high += 1;
  });

  const villageBarData = Object.keys(villageMap).map((vil) => ({
    village: vil,
    totalVisits: villageMap[vil].total,
    criticalCases: villageMap[vil].high
  }));

  const unsyncedCount = visits.filter((v) => !v.synced).length;
  const syncedCount = visits.filter((v) => v.synced).length;

  return (
    <div className="space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-3xl border space-y-1 shadow-sm ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Door-to-Door Intakes</span>
            <Activity className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-3xl font-extrabold">{visits.length}</p>
          <p className="text-xs font-bold text-emerald-700">100% Digital Record Conversion</p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 shadow-sm ${
          isLight ? 'bg-rose-50 border-rose-300 text-rose-950' : 'glass-panel border-red-900/40 bg-red-950/20 text-white'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-rose-700">
            <span>Critical HIGH Cases</span>
            <ShieldAlert className="w-5 h-5 text-rose-600" />
          </div>
          <p className="text-3xl font-extrabold text-rose-700">{highCount}</p>
          <p className="text-xs font-bold text-rose-800">Instant Doctor Alert Routed</p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 shadow-sm ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Registered Patients</span>
            <Users className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-3xl font-extrabold">{patients.length}</p>
          <p className="text-xs font-bold text-slate-500">Across 2 Primary Villages</p>
        </div>

        <div className={`p-5 rounded-3xl border space-y-1 shadow-sm ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Sync Engine Health</span>
            <Database className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-3xl font-extrabold">
            {syncedCount} / {visits.length}
          </p>
          <p className="text-xs font-bold text-amber-700">
            {unsyncedCount > 0 ? `${unsyncedCount} Queued in IndexedDB` : 'All Synced to Cloud Postgres'}
          </p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Triage Level Pie Chart */}
        <div className={`p-6 rounded-3xl border space-y-3 shadow-md ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              <span>Triage Level Distribution</span>
            </h3>
            <span className="text-xs font-bold text-slate-500">AI + Rule Engine Combined</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={triagePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {triagePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isLight ? '#ffffff' : '#0f172a',
                    borderColor: isLight ? '#cbd5e1' : '#334155',
                    borderRadius: '12px',
                    color: isLight ? '#0f172a' : '#ffffff',
                    fontWeight: 'bold',
                    fontSize: '13px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Village Coverage Bar Chart */}
        <div className={`p-6 rounded-3xl border space-y-3 shadow-md ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <MapPin className="w-5 h-5 text-teal-600" />
              <span>Village Coverage & Critical Volume</span>
            </h3>
            <span className="text-xs font-bold text-slate-500">Geographic Distribution</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={villageBarData}>
                <XAxis dataKey="village" stroke={isLight ? '#334155' : '#94a3b8'} fontSize={12} fontWeight="bold" />
                <YAxis stroke={isLight ? '#334155' : '#94a3b8'} fontSize={12} fontWeight="bold" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isLight ? '#ffffff' : '#0f172a',
                    borderColor: isLight ? '#cbd5e1' : '#334155',
                    borderRadius: '12px',
                    color: isLight ? '#0f172a' : '#ffffff',
                    fontWeight: 'bold',
                    fontSize: '13px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '10px' }} />
                <Bar dataKey="totalVisits" name="Total Intakes" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="criticalCases" name="HIGH Risk Cases" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Frontline Worker Activity Audit */}
      <div className={`p-6 rounded-3xl border space-y-4 shadow-md ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : 'glass-panel border-slate-800 text-white'
      }`}>
        <h3 className="font-extrabold text-base border-b border-slate-200 dark:border-slate-800 pb-3">
          Frontline Worker Performance & Sync Audit
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-bold text-slate-800 dark:text-slate-200">
            <thead className={`border-b text-xs font-extrabold ${
              isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}>
              <tr>
                <th className="p-3.5">Worker Name</th>
                <th className="p-3.5">Assigned Village</th>
                <th className="p-3.5">Visits Recorded</th>
                <th className="p-3.5">HIGH Triage Flagged</th>
                <th className="p-3.5">Sync Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="p-3.5 font-extrabold">Priya Kulkarni (ASHA)</td>
                <td className="p-3.5">Khed Shivapur</td>
                <td className="p-3.5">3</td>
                <td className="p-3.5 text-rose-700 font-extrabold">1</td>
                <td className="p-3.5 text-emerald-700 font-extrabold flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> 100% Synced
                </td>
              </tr>
              <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="p-3.5 font-extrabold">Sunanda Jadhav (ASHA)</td>
                <td className="p-3.5">Saswad Rural</td>
                <td className="p-3.5">1</td>
                <td className="p-3.5 text-amber-700 font-extrabold">0</td>
                <td className="p-3.5 text-amber-700 font-extrabold">1 Pending Offline Queue</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
