import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { DashboardData } from '../types';
import {
  BarChart3,
  TrendingUp,
  Layers,
  CheckCircle2,
  Package,
  Calendar,
  AlertCircle,
  RefreshCw,
  Info,
} from 'lucide-react';

export const AuditorDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await api.getDashboard();
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch auditor dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  const metrics = data?.metrics;
  const history = data?.history_last_7_days || [];
  const pallets = data?.pallets_inspection || [];

  const filteredPallets = pallets.filter(
    (p) =>
      p.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.pallet_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Auditor Dashboard & Inspection</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time warehouse occupancy statistics, 7-day capacity history, and pallet inventory inspection.
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Metrics
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Occupancy Rate */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occupancy Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{metrics?.occupancy_rate_percentage}%</p>
          <p className="mt-1 text-xs text-slate-400">
            {metrics?.occupied_count} of {metrics?.total_storage_locations} storage locations used
          </p>
        </div>

        {/* Occupied Storage Slots */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occupied Slots</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{metrics?.occupied_count} pallets</p>
          <p className="mt-1 text-xs text-rose-600 font-medium">Currently on storage floor</p>
        </div>

        {/* Free Capacity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Free Capacity</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{metrics?.free_count} slots</p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">Ready for incoming transfers</p>
        </div>

        {/* Total Item Quantity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Units Stored</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{metrics?.total_stored_items} units</p>
          <p className="mt-1 text-xs text-slate-400">Sum of item quantities across pallets</p>
        </div>
      </div>

      {/* 7-Day Occupancy History Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">7-Day Occupancy History & Free Capacity</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily snapshots of storage capacity utilization (out of 24 total storage locations, excluding A1 transfer point).
            </p>
          </div>
          <div className="mt-2 sm:mt-0 flex items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-blue-600" />
              <span className="text-slate-600">Occupied Count</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-slate-200" />
              <span className="text-slate-600">Free Capacity</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-7 gap-3 sm:gap-6 pt-4">
          {history.map((day) => {
            const occupiedPct = Math.round((day.occupied_count / day.total_capacity) * 100);
            const freePct = 100 - occupiedPct;
            const formattedDate = new Date(day.date).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'numeric',
              day: 'numeric',
            });

            return (
              <div key={day.date} className="flex flex-col items-center">
                <div className="text-[11px] font-bold text-slate-700 mb-2">
                  {day.occupied_count}/24
                </div>

                {/* Stacked Vertical Bar */}
                <div className="relative flex h-48 w-full max-w-[48px] flex-col-reverse rounded-xl bg-slate-100 p-1 border border-slate-200">
                  {/* Occupied portion */}
                  <div
                    className="w-full rounded-lg bg-blue-600 transition-all duration-500 hover:bg-blue-700 group relative cursor-pointer"
                    style={{ height: `${occupiedPct}%` }}
                  >
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-20 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] text-white pointer-events-none shadow">
                      Occupied: {day.occupied_count} ({occupiedPct}%)
                    </div>
                  </div>
                </div>

                <span className="mt-3 text-xs font-semibold text-slate-700 text-center">
                  {formattedDate}
                </span>
                <span className="text-[10px] text-slate-400">
                  {day.free_count} free
                </span>
              </div>
            );
          })}
        </div>

        {/* Methodology note */}
        <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs text-slate-600">
          <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
          <span>
            <strong>Historical Definition:</strong> Daily values reflect end-of-day snapshots of active pallet storage across locations B1–E5 (24 locations total). Transient transfer point A1 is excluded from total storage capacity.
          </span>
        </div>
      </div>

      {/* Pallet Inventory Inspection Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Active Pallet Inventory Inspection</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Auditor inspection log for all pallets currently residing in storage.
            </p>
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by pallet, barcode, product, or location..."
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-full sm:w-72"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Pallet Number</th>
                <th className="py-3 px-4">Barcode</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Loaded Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPallets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No pallets match your inspection query.
                  </td>
                </tr>
              ) : (
                filteredPallets.map((p) => (
                  <tr key={p.pallet_number} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-blue-700 font-mono">
                        {p.location}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-800">{p.pallet_number}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{p.barcode}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{p.item_name}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{p.quantity} units</td>
                    <td className="py-3 px-4 text-slate-500">{new Date(p.loaded_at).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
