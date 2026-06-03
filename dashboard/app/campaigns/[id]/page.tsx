'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '../../../components/Sidebar';
import { apiGet } from '../../../lib/api';

type Job = {
  id: number;
  status: string;
  attempts: number;
  error: string | null;
  user: { name: string; email: string } | null;
};

type Stats = {
  totalSent: number;
  email_opened: number;
  link_clicked: number;
  bounced: number;
  openRate: string;
};

const JOB_STYLE: Record<string, { dot: string; badge: string }> = {
  pending:    { dot: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700 ring-amber-200' },
  processing: { dot: 'bg-blue-400',    badge: 'bg-blue-50 text-blue-700 ring-blue-200' },
  sent:       { dot: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  failed:     { dot: 'bg-rose-400',    badge: 'bg-rose-50 text-rose-700 ring-rose-200' },
};

function MetricCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900">{value ?? '—'}</p>
      <p className="text-xs text-slate-400 mt-1 font-medium">{label}</p>
    </div>
  );
}

export default function CampaignDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiGet(`/campaigns/${id}/jobs`),
      apiGet(`/events/campaign/${id}/stats`),
    ]).then(([jobsData, statsData]) => {
      setJobs(jobsData);
      setStats(statsData);
    }).finally(() => setLoading(false));
  }, [id]);

  const failed  = jobs.filter(j => j.status === 'failed').length;
  const sent    = jobs.filter(j => j.status === 'sent').length;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-8 py-5 flex items-center gap-4 sticky top-0 z-10">
          <button
            onClick={() => router.push('/campaigns')}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-slate-400 font-medium">Campaigns</p>
              <span className="text-slate-300">/</span>
              <p className="text-xs text-slate-600 font-semibold">Campaign #{id}</p>
            </div>
            <h1 className="text-lg font-bold text-slate-900 mt-0.5">Campaign #{id}</h1>
          </div>
        </div>

        <div className="px-8 py-6 space-y-6">
          {/* Metric cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total sent"
              value={stats?.totalSent ?? 0}
              color="bg-slate-800"
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>}
            />
            <MetricCard
              label="Emails opened"
              value={stats?.email_opened ?? 0}
              color="bg-blue-500"
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>}
            />
            <MetricCard
              label="Links clicked"
              value={stats?.link_clicked ?? 0}
              color="bg-indigo-500"
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>}
            />
            <MetricCard
              label="Open rate"
              value={stats?.openRate ?? '0%'}
              color="bg-emerald-500"
              icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
            />
          </div>

          {/* Jobs breakdown */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total jobs', value: jobs.length,  bg: 'bg-slate-50', text: 'text-slate-700' },
              { label: 'Sent',       value: sent,         bg: 'bg-emerald-50', text: 'text-emerald-700' },
              { label: 'Failed',     value: failed,       bg: 'bg-rose-50', text: 'text-rose-700' },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-2xl border border-slate-100 px-5 py-4 flex items-center justify-between`}>
                <span className="text-sm text-slate-500 font-medium">{s.label}</span>
                <span className={`text-xl font-bold ${s.text}`}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Jobs table */}
          {loading ? (
            <div className="flex items-center gap-3 text-slate-400 text-sm py-12 justify-center">
              <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Loading jobs…
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Job executions</h2>
                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                  {jobs.length} total
                </span>
              </div>
              {jobs.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  No jobs have been created yet. Start the campaign to enqueue jobs.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['User', 'Email', 'Status', 'Attempts', 'Error'].map(h => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {jobs.map((job) => {
                      const s = JOB_STYLE[job.status] ?? JOB_STYLE['pending'];
                      return (
                        <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center">
                                {job.user?.name?.[0]?.toUpperCase() ?? '?'}
                              </div>
                              <span className="font-medium text-slate-800">{job.user?.name ?? '—'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-slate-400">{job.user?.email ?? '—'}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ${s.badge}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-slate-500">{job.attempts}</td>
                          <td className="px-6 py-3.5 text-rose-500 text-xs font-mono">{job.error ?? '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
