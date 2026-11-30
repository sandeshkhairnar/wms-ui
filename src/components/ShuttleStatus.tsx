import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Shuttle } from '../types';
import { Cpu, Battery, BatteryCharging, Clock, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export const ShuttleStatus: React.FC = () => {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchShuttle = async () => {
    try {
      const data = await api.getShuttle();
      setShuttle(data);
      setError(null);
      setLastRefreshed(new Date());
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

  const getBatteryColor = (percentage: number) => {
    if (percentage > 50) return 'text-emerald-600 bg-emerald-500';
    if (percentage > 20) return 'text-amber-500 bg-amber-500';
    return 'text-rose-600 bg-rose-500';
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Floor Transfer Shuttle Status</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time automated shuttle telemetry stored persistently in the database.
          </p>
        </div>
        <button
          onClick={fetchShuttle}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Status
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !shuttle ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-slate-500">Connecting to shuttle telemetry...</p>
          </div>
        </div>
      ) : shuttle ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Main Shuttle Card */}
          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Cpu className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{shuttle.identifier}</h2>
                  <p className="text-xs text-slate-500">Autonomous Pallet Carrier (A1 ↔ 5×5 Storage)</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {shuttle.status}
              </span>
            </div>

            <div className="mt-6 space-y-6">
              {/* Battery Section */}
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-semibold text-slate-700 flex items-center gap-2">
                    <Battery className="h-4 w-4 text-slate-500" />
                    Battery Charge Level
                  </span>
                  <span className="text-base font-bold text-slate-900">{shuttle.battery_percentage}%</span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getBatteryColor(shuttle.battery_percentage).split(' ')[1]}`}
                    style={{ width: `${shuttle.battery_percentage}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  Operates within optimal voltage parameters (48V LiFePO4).
                </p>
              </div>

              {/* Shuttle Specs Grid */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Target Waypoint</p>
                  <p className="text-sm font-semibold text-slate-800">A1 (Transient Transfer Point)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Transfer Time</p>
                  <p className="text-sm font-semibold text-slate-800">Instantaneous (Simulated)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Payload Capacity</p>
                  <p className="text-sm font-semibold text-slate-800">1 Standard Euro-Pallet (1,200 kg)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Telemetry Sync</p>
                  <p className="text-sm font-semibold text-slate-800">PostgreSQL Backed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostics Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
                Telemetry Health
              </h3>
              <ul className="space-y-3.5 text-sm">
                <li className="flex items-center justify-between text-slate-600">
                  <span>Navigation Rails:</span>
                  <span className="font-semibold text-emerald-600">Calibrated</span>
                </li>
                <li className="flex items-center justify-between text-slate-600">
                  <span>Optical Sensor:</span>
                  <span className="font-semibold text-emerald-600">Active</span>
                </li>
                <li className="flex items-center justify-between text-slate-600">
                  <span>Transfer Dock:</span>
                  <span className="font-semibold text-emerald-600">Locked at A1</span>
                </li>
                <li className="flex items-center justify-between text-slate-600">
                  <span>Firmware:</span>
                  <span className="font-mono text-xs text-slate-500">v2.4.0-iitb</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 flex items-center gap-2 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Last refreshed: {lastRefreshed.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
