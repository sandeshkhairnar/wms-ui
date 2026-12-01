import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Shuttle } from '../types';
import { Cpu, RefreshCw, AlertCircle } from 'lucide-react';

export const ShuttleStatus: React.FC = () => {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShuttle = async () => {
    try {
      const data = await api.getShuttle();
      setShuttle(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch shuttle status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShuttle();
    const interval = setInterval(fetchShuttle, 4000);
    return () => clearInterval(interval);
  }, []);

  const getBatteryBarColor = (percentage: number) => {
    if (percentage > 50) return 'bg-emerald-500';
    if (percentage > 20) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Shuttle Status</h1>
          <p className="mt-0.5 text-xs text-slate-400">Active floor shuttle unit</p>
        </div>
        <button
          onClick={fetchShuttle}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !shuttle ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-[#26293b] bg-[#141621]">
          <RefreshCw className="h-5 w-5 animate-spin text-[#5b4ee4]" />
        </div>
      ) : shuttle ? (
        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-6 space-y-5">
          {/* Unit Header */}
          <div className="flex items-center justify-between border-b border-[#232638] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5b4ee4]/40 bg-[#5b4ee4]/15 text-[#9e94ff]">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">{shuttle.identifier}</h2>
                <p className="text-xs text-slate-400">Home dock A1</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <span className="h-2 w-2 rounded-sm bg-emerald-400" />
              <span>{shuttle.status}</span>
            </div>
          </div>

          {/* Battery */}
          <div className="rounded-xl border border-[#2d3147] bg-[#1e2130] p-4">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="text-slate-400">Battery</span>
              <span className="font-semibold text-white">{shuttle.battery_percentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-md bg-[#0d0e14] border border-[#26293b]">
              <div
                className={`h-full rounded-sm transition-all duration-500 ${getBatteryBarColor(shuttle.battery_percentage)}`}
                style={{ width: `${shuttle.battery_percentage}%` }}
              />
            </div>
          </div>

          {/* Core DB Fields */}
          <div className="rounded-xl border border-[#2d3147] bg-[#1e2130] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Identifier</span>
              <span className="font-mono text-slate-200">{shuttle.identifier}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Status</span>
              <span className="text-slate-200">{shuttle.status}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#2d3147]">
              <span className="text-slate-400">Updated</span>
              <span className="text-slate-300">{new Date(shuttle.updated_at).toLocaleString()}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
