import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { api } from '../api';
import { DashboardData } from '../types';
import { AlertCircle, RefreshCw } from 'lucide-react';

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
      setError(err.message || 'Failed to fetch dashboard data.');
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
        <RefreshCw className="h-5 w-5 animate-spin text-[#5b4ee4]" />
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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Dashboard</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Occupancy metrics & 7-day history
          </p>
        </div>
        <button
          onClick={fetchDashboard}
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

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5">
          <span className="text-xs text-slate-400">Occupancy Rate</span>
          <p className="mt-2 text-2xl font-semibold text-white">
            {metrics?.occupancy_rate_percentage}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics?.occupied_count} of {metrics?.total_storage_locations} bays used
          </p>
        </div>

        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5">
          <span className="text-xs text-slate-400">Occupied</span>
          <p className="mt-2 text-2xl font-semibold text-rose-300">
            {metrics?.occupied_count}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pallets in storage</p>
        </div>

        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5">
          <span className="text-xs text-slate-400">Free Capacity</span>
          <p className="mt-2 text-2xl font-semibold text-emerald-300">
            {metrics?.free_count}
          </p>
          <p className="mt-1 text-xs text-slate-500">Available bays</p>
        </div>

        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5">
          <span className="text-xs text-slate-400">Total Units</span>
          <p className="mt-2 text-2xl font-semibold text-white">
            {metrics?.total_stored_items}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across stored pallets</p>
        </div>
      </div>

      {/* 7-Day Occupancy Chart (ApexCharts) */}
      <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5 sm:p-6 mb-6">
        <div className="border-b border-[#232638] pb-4 mb-4">
          <h2 className="text-base font-semibold text-white">7-Day Occupancy</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            End-of-day snapshots across 24 storage bays (A1 excluded)
          </p>
        </div>

        <div className="w-full">
          <Chart
            type="bar"
            height={280}
            series={[
              {
                name: 'Occupied',
                data: history.map((day) => day.occupied_count),
              },
              {
                name: 'Free',
                data: history.map((day) => day.free_count),
              },
            ]}
            options={{
              chart: {
                type: 'bar',
                stacked: true,
                background: 'transparent',
                toolbar: { show: false },
                fontFamily: 'inherit',
              },
              theme: { mode: 'dark' },
              colors: ['#5b4ee4', '#2a2e42'],
              plotOptions: {
                bar: {
                  horizontal: false,
                  columnWidth: '40%',
                  borderRadius: 6,
                  borderRadiusApplication: 'end',
                },
              },
              dataLabels: { enabled: false },
              stroke: {
                show: true,
                width: 2,
                colors: ['#141621'],
              },
              grid: {
                borderColor: '#232638',
                strokeDashArray: 4,
                xaxis: { lines: { show: false } },
              },
              xaxis: {
                categories: history.map((day) =>
                  new Date(day.date).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })
                ),
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: {
                  style: {
                    colors: '#94a3b8',
                    fontSize: '11px',
                  },
                },
              },
              yaxis: {
                min: 0,
                max: 24,
                tickAmount: 4,
                labels: {
                  style: {
                    colors: '#94a3b8',
                    fontSize: '11px',
                  },
                },
              },
              legend: {
                position: 'top',
                horizontalAlign: 'right',
                fontSize: '12px',
                labels: { colors: '#cbd5e1' },
                markers: { size: 6, shape: 'square' },
              },
              tooltip: {
                theme: 'dark',
                y: {
                  formatter: (val: number) => `${val} bays`,
                },
              },
            } satisfies ApexOptions}
          />
        </div>
      </div>

      {/* Pallet Inventory Table */}
      <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#232638] pb-4 mb-4 gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Inventory</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Active pallets currently in storage
            </p>
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by bay, pallet, barcode, or item..."
            className="rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none w-full sm:w-72 transition-colors"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e2130] text-slate-400 font-medium border-b border-[#2d3147]">
              <tr>
                <th className="py-2.5 px-4 rounded-tl-lg">Bay</th>
                <th className="py-2.5 px-4">Pallet</th>
                <th className="py-2.5 px-4">Barcode</th>
                <th className="py-2.5 px-4">Item</th>
                <th className="py-2.5 px-4">Qty</th>
                <th className="py-2.5 px-4 rounded-tr-lg">Loaded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232638] text-slate-300">
              {filteredPallets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No matching pallets found.
                  </td>
                </tr>
              ) : (
                filteredPallets.map((p) => (
                  <tr key={p.pallet_number} className="hover:bg-[#1e2130]/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-[#9e94ff]">
                      {p.location}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-200">{p.pallet_number}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{p.barcode}</td>
                    <td className="py-3 px-4 font-medium text-white">{p.item_name}</td>
                    <td className="py-3 px-4 font-medium text-slate-200">{p.quantity}</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(p.loaded_at).toLocaleString()}</td>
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
