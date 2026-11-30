import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { Location } from '../types';
import { useAuth } from '../context/AuthContext';
import { LoadPalletModal } from './LoadPalletModal';
import {
  Package,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Box,
  Layers,
  Calendar,
  Barcode,
  Info,
} from 'lucide-react';

export const WarehouseMap: React.FC = () => {
  const { isAdmin, isTechnician } = useAuth();
  const canOperate = isAdmin || isTechnician;

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [loadTargetCode, setLoadTargetCode] = useState<string | undefined>(undefined);
  const [isUnloading, setIsUnloading] = useState(false);

  const fetchLocations = useCallback(async (isBackground = false) => {
    try {
      const data = await api.getLocations();
      setLocations(data);
      setError(null);
      // Keep selectedLocation synchronized if it's currently open
      setSelectedLocation((prev) => {
        if (!prev) return null;
        return data.find((l) => l.code === prev.code) || null;
      });
    } catch (err: any) {
      if (!isBackground) {
        setError(err.message || 'Failed to fetch warehouse floor locations.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Polling every 3 seconds while browser tab is visible (fulfilling multi-session sync under 5s requirement)
  useEffect(() => {
    fetchLocations();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchLocations(true);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [fetchLocations]);

  // Handle Unload operation
  const handleUnload = async (code: string) => {
    if (!canOperate) return;
    setIsUnloading(true);
    setNotification(null);
    try {
      const res = await api.unloadPallet(code);
      setNotification({ message: res.message, type: 'success' });
      await fetchLocations(true);
    } catch (err: any) {
      setNotification({ message: err.message || 'Failed to unload pallet.', type: 'error' });
    } finally {
      setIsUnloading(false);
    }
  };

  const handleOpenLoad = (code?: string) => {
    setLoadTargetCode(code);
    setIsLoadModalOpen(true);
  };

  const handleLoadSuccess = async (msg: string) => {
    setNotification({ message: msg, type: 'success' });
    await fetchLocations(true);
  };

  // Group locations into a 5x5 grid (rows 1-5, cols A-E)
  const cols = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];

  const getLocationAt = (col: string, row: number) => {
    const code = `${col}${row}`;
    return locations.find((l) => l.code === code);
  };

  const freeStorageLocations = locations.filter((l) => !l.is_transfer_point && !l.is_occupied);
  const occupiedCount = locations.filter((l) => !l.is_transfer_point && l.is_occupied).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header and Controls */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">5×5 Warehouse Floor Grid</h1>
          <p className="mt-1 text-sm text-slate-500">
            Automated shuttle floor. Storage capacity: 24 locations (A1 is the transfer point).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canOperate && (
            <button
              onClick={() => handleOpenLoad()}
              disabled={freeStorageLocations.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <ArrowDownLeft className="h-4 w-4" />
              Load Pallet (A1 ➔ Storage)
            </button>
          )}
          <button
            onClick={() => fetchLocations()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50"
            title="Refresh floor state"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            notification.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Legend & Stats Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <span className="font-semibold text-slate-500 uppercase tracking-wider">Legend:</span>
          {/* Transfer Point */}
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded border-2 border-indigo-500 bg-indigo-50 font-bold text-indigo-700 text-[10px]">
              A1
            </span>
            <span className="text-slate-700 font-medium">A1 Transfer Point (Transient)</span>
          </div>
          {/* Free Storage */}
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded border border-emerald-400 bg-emerald-50 font-bold text-emerald-700 text-[10px]">
              FREE
            </span>
            <span className="text-slate-700 font-medium">Free Location ({24 - occupiedCount})</span>
          </div>
          {/* Occupied Storage */}
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded border border-rose-400 bg-rose-50 font-bold text-rose-700 text-[10px]">
              OCC
            </span>
            <span className="text-slate-700 font-medium">Occupied Location ({occupiedCount})</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Real-time sync active (3s polling)</span>
        </div>
      </div>

      {/* Main Grid Floor + Detail Panel Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* The 5x5 Floor Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm overflow-x-auto">
          <div className="min-w-[480px]">
            {/* Column Headers (A, B, C, D, E) */}
            <div className="grid grid-cols-6 gap-2 text-center text-xs font-bold text-slate-500 pb-2">
              <div className="flex items-center justify-center text-slate-400">Row \ Col</div>
              {cols.map((col) => (
                <div key={col} className="rounded-lg bg-slate-100 py-1.5 uppercase tracking-wider text-slate-700">
                  Column {col}
                </div>
              ))}
            </div>

            {/* Grid Rows (1 to 5) */}
            <div className="space-y-2">
              {rows.map((row) => (
                <div key={row} className="grid grid-cols-6 gap-2">
                  {/* Row Header Label */}
                  <div className="flex items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                    Row {row}
                  </div>

                  {/* 5 Location Cells */}
                  {cols.map((col) => {
                    const loc = getLocationAt(col, row);
                    if (!loc) {
                      return <div key={`${col}${row}`} className="h-24 rounded-xl border border-dashed border-slate-200" />;
                    }

                    const isA1 = loc.is_transfer_point;
                    const isOccupied = loc.is_occupied;
                    const isSelected = selectedLocation?.code === loc.code;

                    let cardClass = '';
                    if (isA1) {
                      cardClass = isSelected
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                        : 'border-indigo-300 bg-indigo-50/50 hover:border-indigo-400';
                    } else if (isOccupied) {
                      cardClass = isSelected
                        ? 'border-rose-600 bg-rose-50 ring-2 ring-rose-500/20'
                        : 'border-rose-200 bg-rose-50/40 hover:border-rose-300';
                    } else {
                      cardClass = isSelected
                        ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20'
                        : 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-300';
                    }

                    return (
                      <button
                        key={loc.code}
                        type="button"
                        onClick={() => setSelectedLocation(loc)}
                        className={`group relative flex h-24 flex-col justify-between rounded-xl border p-2.5 text-left transition-all ${cardClass}`}
                      >
                        {/* Top row: Code + status badge */}
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs font-extrabold ${
                              isA1 ? 'text-indigo-900' : isOccupied ? 'text-rose-900' : 'text-emerald-900'
                            }`}
                          >
                            {loc.code}
                          </span>

                          {isA1 ? (
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-800 tracking-wider">
                              TRANSFER
                            </span>
                          ) : isOccupied ? (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-800 tracking-wider">
                              OCCUPIED
                            </span>
                          ) : (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 tracking-wider">
                              FREE
                            </span>
                          )}
                        </div>

                        {/* Center / Body: Pallet preview or empty indicator */}
                        <div className="my-auto truncate w-full">
                          {isA1 ? (
                            <p className="text-[10px] text-indigo-700 font-medium leading-tight">
                              Shuttle Dock
                            </p>
                          ) : isOccupied && loc.pallet ? (
                            <div>
                              <p className="text-[11px] font-bold text-slate-800 truncate" title={loc.pallet.item_name}>
                                {loc.pallet.item_name}
                              </p>
                              <p className="text-[10px] font-mono text-slate-500 truncate">
                                {loc.pallet.pallet_number} (×{loc.pallet.quantity})
                              </p>
                            </div>
                          ) : (
                            <p className="text-[10px] text-emerald-600 font-medium">
                              Empty Slot
                            </p>
                          )}
                        </div>

                        {/* Bottom: helper text */}
                        <div className="text-[9px] text-slate-400 group-hover:text-slate-600 transition-colors">
                          Click to inspect
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Location Details & Action Drawer */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          {selectedLocation ? (
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-sm ${
                      selectedLocation.is_transfer_point
                        ? 'bg-indigo-100 text-indigo-700'
                        : selectedLocation.is_occupied
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {selectedLocation.code}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Location {selectedLocation.code}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Row {selectedLocation.row}, Column {selectedLocation.col}
                    </p>
                  </div>
                </div>

                {selectedLocation.is_transfer_point ? (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800">
                    Transfer Point
                  </span>
                ) : selectedLocation.is_occupied ? (
                  <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                    Occupied
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    Available
                  </span>
                )}
              </div>

              {/* Transfer Point A1 Description */}
              {selectedLocation.is_transfer_point ? (
                <div className="mt-6 rounded-xl bg-indigo-50/70 p-4 border border-indigo-100 text-xs text-indigo-900 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">Transient Transfer Point A1</strong>
                      Pallets enter and leave the warehouse floor at this location. Unloading returns pallets to A1
                      and removes them from active inventory without requiring a separate tray-clear operation.
                    </div>
                  </div>
                </div>
              ) : selectedLocation.is_occupied && selectedLocation.pallet ? (
                /* Occupied Location Pallet Details */
                <div className="mt-6 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Stored Pallet Details
                  </h3>

                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 space-y-3">
                    <div className="flex items-start justify-between">
                      <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Box className="h-3.5 w-3.5 text-slate-400" /> Item / Product:
                      </span>
                      <span className="text-xs font-bold text-slate-900 text-right">
                        {selectedLocation.pallet.item_name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-slate-400" /> Pallet Number:
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {selectedLocation.pallet.pallet_number}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Barcode className="h-3.5 w-3.5 text-slate-400" /> Barcode:
                      </span>
                      <span className="font-mono text-xs text-slate-700">
                        {selectedLocation.pallet.barcode}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Quantity in Pallet:</span>
                      <span className="text-xs font-bold text-slate-900">
                        {selectedLocation.pallet.quantity} units
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> Stored Date:
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(selectedLocation.pallet.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions for Technician/Admin */}
                  {canOperate ? (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleUnload(selectedLocation.code)}
                        disabled={isUnloading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 py-2.5 px-4 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50 transition-colors"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                        {isUnloading ? 'Returning to A1...' : `Unload Pallet from ${selectedLocation.code}`}
                      </button>
                      <p className="mt-1.5 text-center text-[10px] text-slate-400">
                        Shuttle will transfer pallet to A1 and remove it from warehouse stock.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic text-center">
                      Auditor account has read-only access.
                    </p>
                  )}
                </div>
              ) : (
                /* Free Storage Location */
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-100 text-xs text-emerald-800">
                    <p className="font-semibold">Storage Location is Free</p>
                    <p className="mt-1 text-slate-600">
                      Ready to receive a pallet from A1 via autonomous shuttle transfer.
                    </p>
                  </div>

                  {canOperate && (
                    <button
                      type="button"
                      onClick={() => handleOpenLoad(selectedLocation.code)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                    >
                      <ArrowDownLeft className="h-4 w-4" />
                      Load Pallet into {selectedLocation.code}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <Package className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-600">No Location Selected</p>
              <p className="text-xs text-slate-400 max-w-[200px] mt-1">
                Select any location on the 5×5 floor grid to view details and execute shuttle transfers.
              </p>
            </div>
          )}

          {/* Bottom Footnote */}
          <div className="mt-6 border-t border-slate-100 pt-3 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Floor Grid: 5×5 (25 locations)</span>
            <span>A1 = Transfer Point</span>
          </div>
        </div>
      </div>

      {/* Load Pallet Modal Dialog */}
      <LoadPalletModal
        isOpen={isLoadModalOpen}
        onClose={() => setIsLoadModalOpen(false)}
        onSuccess={handleLoadSuccess}
        initialDestination={loadTargetCode}
        freeLocations={freeStorageLocations}
      />
    </div>
  );
};
