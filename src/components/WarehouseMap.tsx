import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { Location } from '../types';
import { useAuth } from '../context/AuthContext';
import { LoadPalletModal } from './LoadPalletModal';
import { Plus, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

export const WarehouseMap: React.FC = () => {
  const { isAdmin, isTechnician } = useAuth();
  const canOperate = isAdmin || isTechnician;

  const [locations, setLocations] = useState<Location[]>([]);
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
      setSelectedLocation((prev) => {
        if (!prev) return null;
        return data.find((l) => l.code === prev.code) || null;
      });
    } catch (err: any) {
      if (!isBackground) {
        setError(err.message || 'Failed to load floor locations.');
      }
    }
  }, []);

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchLocations(true);
      }
    }, 3000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchLocations(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchLocations]);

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
      {/* Page Header */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Warehouse Floor</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {occupiedCount} of 24 bays occupied
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {canOperate && (
            <button
              onClick={() => handleOpenLoad()}
              disabled={freeStorageLocations.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5b4ee4] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6a5df2] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Load Pallet
            </button>
          )}
          <button
            onClick={() => fetchLocations()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {notification && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            notification.type === 'success'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Minimal Legend Strip */}
      <div className="mb-5 flex flex-wrap items-center gap-6 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#5b4ee4]" />
          <span>Transfer (A1)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          <span>Free ({24 - occupiedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
          <span>Occupied ({occupiedCount})</span>
        </div>
      </div>

      {/* Main Content: 5x5 Grid + Bay Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 5x5 Floor Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-[#26293b] bg-[#141621] p-4 sm:p-5 overflow-x-auto">
          <div className="min-w-[460px]">
            {/* Simple Column Coordinates */}
            <div className="grid grid-cols-[28px_repeat(5,1fr)] gap-2 text-center text-[11px] font-medium text-slate-500 pb-2">
              <div />
              {cols.map((col) => (
                <div key={col}>{col}</div>
              ))}
            </div>

            {/* Rows 1-5 */}
            <div className="space-y-2">
              {rows.map((row) => (
                <div key={row} className="grid grid-cols-[28px_repeat(5,1fr)] gap-2 items-center">
                  {/* Simple Row Number */}
                  <div className="text-center text-[11px] font-medium text-slate-500">
                    {row}
                  </div>

                  {cols.map((col) => {
                    const loc = getLocationAt(col, row);
                    if (!loc) {
                      return <div key={`${col}${row}`} className="h-[88px] rounded-xl border border-dashed border-[#2d3147]" />;
                    }

                    const isA1 = loc.is_transfer_point;
                    const isOccupied = loc.is_occupied;
                    const isSelected = selectedLocation?.code === loc.code;

                    let cardClass = '';
                    if (isA1) {
                      cardClass = isSelected
                        ? 'border-[#7c70ff] bg-[#5b4ee4]/25'
                        : 'border-[#5b4ee4]/50 bg-[#5b4ee4]/10 hover:border-[#6c5ff5]';
                    } else if (isOccupied) {
                      cardClass = isSelected
                        ? 'border-rose-400 bg-rose-950/35'
                        : 'border-rose-500/35 bg-[#1e2130] hover:border-rose-400/70';
                    } else {
                      cardClass = isSelected
                        ? 'border-emerald-400 bg-emerald-950/30'
                        : 'border-emerald-500/30 bg-[#1e2130] hover:border-emerald-400/65';
                    }

                    return (
                      <button
                        key={loc.code}
                        type="button"
                        onClick={() => setSelectedLocation(loc)}
                        className={`flex h-[88px] flex-col justify-between rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${cardClass}`}
                      >
                        {/* Top: Code + Accessible Text Indicator */}
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs font-semibold ${
                              isA1 ? 'text-[#b8b0ff]' : isOccupied ? 'text-rose-300' : 'text-emerald-300'
                            }`}
                          >
                            {loc.code}
                          </span>
                          <span
                            className={`text-[10px] font-medium ${
                              isA1 ? 'text-[#9e94ff]' : isOccupied ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {isA1 ? 'Transfer' : isOccupied ? 'Occupied' : 'Free'}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="w-full truncate">
                          {isA1 ? (
                            <p className="text-[11px] text-slate-300">Entry / Exit</p>
                          ) : isOccupied && loc.pallet ? (
                            <div>
                              <p className="text-xs font-medium text-white truncate" title={loc.pallet.item_name}>
                                {loc.pallet.item_name}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                                {loc.pallet.pallet_number} · {loc.pallet.quantity}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bay Inspector Panel */}
        <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5 flex flex-col justify-between">
          {selectedLocation ? (
            <div>
              <div className="flex items-center justify-between border-b border-[#232638] pb-3.5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Bay {selectedLocation.code}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedLocation.is_transfer_point
                      ? 'Transfer Point'
                      : selectedLocation.is_occupied
                      ? 'Occupied'
                      : 'Free'}
                  </p>
                </div>
                <span
                  className={`h-2.5 w-2.5 rounded-sm ${
                    selectedLocation.is_transfer_point
                      ? 'bg-[#5b4ee4]'
                      : selectedLocation.is_occupied
                      ? 'bg-rose-400'
                      : 'bg-emerald-400'
                  }`}
                />
              </div>

              {selectedLocation.is_transfer_point ? (
                <div className="mt-5 rounded-xl border border-[#2d3147] bg-[#1e2130] p-4 text-xs text-slate-300 leading-relaxed">
                  Pallets enter and leave the warehouse through bay A1. Unloading returns a pallet here and removes it from stock.
                </div>
              ) : selectedLocation.is_occupied && selectedLocation.pallet ? (
                <div className="mt-5 space-y-5">
                  <div className="rounded-xl bg-[#1e2130] p-4 border border-[#2d3147] space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Item</span>
                      <span className="font-medium text-white text-right">
                        {selectedLocation.pallet.item_name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Pallet</span>
                      <span className="font-mono text-slate-200">
                        {selectedLocation.pallet.pallet_number}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Barcode</span>
                      <span className="font-mono text-slate-300">
                        {selectedLocation.pallet.barcode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Quantity</span>
                      <span className="font-medium text-white">
                        {selectedLocation.pallet.quantity}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2d3147]">
                      <span className="text-slate-400">Loaded</span>
                      <span className="text-slate-300">
                        {new Date(selectedLocation.pallet.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {canOperate ? (
                    <button
                      type="button"
                      onClick={() => handleUnload(selectedLocation.code)}
                      disabled={isUnloading}
                      className="w-full rounded-lg bg-rose-600 py-2.5 px-4 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isUnloading ? 'Unloading...' : 'Unload Pallet'}
                    </button>
                  ) : (
                    <p className="text-xs text-slate-500">Read-only access</p>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <p className="text-xs text-slate-400">
                    This bay is empty and available for storage.
                  </p>

                  {canOperate && (
                    <button
                      type="button"
                      onClick={() => handleOpenLoad(selectedLocation.code)}
                      className="w-full rounded-lg bg-[#5b4ee4] py-2.5 px-4 text-xs font-medium text-white hover:bg-[#6a5df2] transition-colors cursor-pointer"
                    >
                      Load Pallet to {selectedLocation.code}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="my-auto py-12 text-center">
              <p className="text-xs text-slate-400">Select a bay to inspect details</p>
            </div>
          )}
        </div>
      </div>

      {/* Load Pallet Dialog */}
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
