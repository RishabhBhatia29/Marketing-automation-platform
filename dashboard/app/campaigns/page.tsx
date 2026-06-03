'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../../components/Sidebar';
import { apiGet, apiPost } from '../../lib/api';

type Campaign = {
  id: number;
  name: string;
  status: string;
  scheduledAt: string | null;
  createdAt: string;
  jobs: { status: string }[];
};

const STATUS_STYLE: Record<string, { dot: string; badge: string; label: string }> = {
  pending:   { dot: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700 ring-amber-200',   label: 'Pending' },
  running:   { dot: 'bg-blue-400',    badge: 'bg-blue-50 text-blue-700 ring-blue-200',       label: 'Running' },
  completed: { dot: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', label: 'Completed' },
  failed:    { dot: 'bg-rose-400',    badge: 'bg-rose-50 text-rose-700 ring-rose-200',       label: 'Failed' },
};

function StatCard({ label, value, sub, color }: { label: string; value: number; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <div className="w-2 h-2 rounded-full bg-white opacity-90" />
      </div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function CampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<number | null>(null);
  const [role, setRole] = useState('');

  useEffect(() => {
    setRole(localStorage.getItem('role') ?? '');
    apiGet('/campaigns')
      .then(setCampaigns)
      .finally(() => setLoading(false));
  }, []);

  async function startCampaign(id: number) {
    setStarting(id);
    await apiPost(`/campaigns/${id}/start`);
    const updated = await apiGet('/campaigns');
    setCampaigns(updated);
    setStarting(null);
  }

  const counts = {
    total:     campaigns.length,
    pending:   campaigns.filter(c => c.status === 'pending').length,
    running:   campaigns.filter(c => c.status === 'running').length,
    completed: campaigns.filter(c => c.status === 'completed').length,
  };

  const canWrite = role === 'admin' || role === 'marketer';

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-8 py-5 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Campaigns</h1>
            <p className="text-slate-400 text-xs mt-0.5">Manage and monitor your marketing campaigns</p>
          </div>
          {canWrite && (
            <button
              onClick={() => router.push('/campaigns/new')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-indigo-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Campaign
            </button>
          )}
        </div>

        <div className="px-8 py-6 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total campaigns" value={counts.total}     color="bg-slate-800" />
            <StatCard label="Pending"         value={counts.pending}   color="bg-amber-400" />
            <StatCard label="Running"         value={counts.running}   color="bg-blue-500" />
            <StatCard label="Completed"       value={counts.completed} color="bg-emerald-500" />
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center gap-3 text-slate-400 text-sm py-12 justify-center">
              <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Loading campaigns…
            </div>
          ) : campaigns.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 py-20 flex flex-col items-center gap-4 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
              <div className="text-center">
                <p className="text-slate-700 font-semibold">No campaigns yet</p>
                <p className="text-slate-400 text-sm mt-1">Create your first campaign to get started</p>
              </div>
              {canWrite && (
                <button
                  onClick={() => router.push('/campaigns/new')}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors mt-2"
                >
                  + New Campaign
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Campaign</th>
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Jobs</th>
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Scheduled</th>
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {campaigns.map((c) => {
                    const s = STATUS_STYLE[c.status] ?? STATUS_STYLE['pending'];
                    const jobCount = c.jobs?.length ?? 0;
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                        onClick={() => router.push(`/campaigns/${c.id}`)}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                              #{c.id}
                            </div>
                            <span className="font-semibold text-slate-800">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ${s.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                            {s.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{jobCount} jobs</td>
                        <td className="px-6 py-4 text-slate-500">
                          {c.scheduledAt ? new Date(c.scheduledAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                          {canWrite && c.status === 'pending' && (
                            <button
                              onClick={() => startCampaign(c.id)}
                              disabled={starting === c.id}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-xs font-semibold rounded-lg transition-colors"
                            >
                              {starting === c.id ? 'Starting…' : '▶ Start'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
