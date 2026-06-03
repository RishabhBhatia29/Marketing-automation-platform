'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../../../components/Sidebar';
import { apiPost } from '../../../lib/api';

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('IN');
  const [signupDays, setSignupDays] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!name.trim()) { setError('Campaign name is required'); return; }
    setLoading(true);
    setError('');
    try {
      const campaign = await apiPost('/campaigns', { name });
      const filters: Record<string, any> = {};
      if (country) filters.country = country;
      if (signupDays) filters.signupDaysBefore = parseInt(signupDays);
      await apiPost('/segments', { campaignId: campaign.id, filters });
      router.push('/campaigns');
    } catch {
      setError('Failed to create campaign. Please try again.');
      setLoading(false);
    }
  }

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
              <p className="text-xs text-slate-600 font-semibold">New</p>
            </div>
            <h1 className="text-lg font-bold text-slate-900 mt-0.5">Create Campaign</h1>
          </div>
        </div>

        <div className="px-8 py-8 max-w-2xl">
          <div className="space-y-5">

            {/* Campaign details card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Campaign details</p>
                  <p className="text-xs text-slate-400">Basic information about your campaign</p>
                </div>
              </div>
              <div className="px-6 py-5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Campaign name *
                </label>
                <input
                  autoFocus
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. India Re-engagement Q3"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Audience segment card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Audience segment</p>
                  <p className="text-xs text-slate-400">Define who will receive this campaign</p>
                </div>
              </div>
              <div className="px-6 py-5 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
                  >
                    <option value="IN">🇮🇳  India (IN)</option>
                    <option value="US">🇺🇸  United States (US)</option>
                    <option value="UK">🇬🇧  United Kingdom (UK)</option>
                    <option value="">🌍  All countries</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Signed up more than X days ago
                    <span className="ml-1.5 text-slate-400 normal-case font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      value={signupDays}
                      onChange={e => setSignupDays(e.target.value)}
                      placeholder="e.g. 90"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition pr-14"
                    />
                    {signupDays && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">days</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Targets users whose account is older than this many days.
                  </p>
                </div>

                {/* Preview pill */}
                <div className="bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-2">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  <p className="text-xs text-slate-500">
                    Targeting users from <strong>{country || 'all countries'}</strong>
                    {signupDays ? ` who signed up more than ${signupDays} days ago` : ''}
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-100">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-rose-600 text-sm">{error}</p>
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => router.push('/campaigns')}
                className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={loading || !name.trim()}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-semibold transition-colors shadow-sm shadow-indigo-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Creating…
                  </>
                ) : 'Create campaign →'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
