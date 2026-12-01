import React, { useState } from 'react';
import { api } from '../api';
import { Location } from '../types';
import { X, AlertCircle } from 'lucide-react';

interface LoadPalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  initialDestination?: string;
  freeLocations: Location[];
}

export const LoadPalletModal: React.FC<LoadPalletModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialDestination,
  freeLocations,
}) => {
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState<number | ''>(10);
  const [destination, setDestination] = useState(initialDestination || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setPalletNumber('');
      setBarcode('');
      setItemName('');
      setQuantity(10);
      setError(null);
      setDestination(initialDestination || freeLocations[0]?.code || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialDestination]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!palletNumber.trim() || !barcode.trim() || !itemName.trim() || !destination) {
      setError('All fields are required.');
      return;
    }
    if (!quantity || Number(quantity) <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await api.loadPallet({
        pallet_number: palletNumber.trim(),
        barcode: barcode.trim(),
        item_name: itemName.trim(),
        quantity: Number(quantity),
        destination: destination.trim().toUpperCase(),
      });
      onSuccess(res.message);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to load pallet.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#26293b] bg-[#141621] p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-[#232638] pb-3">
          <div>
            <h2 className="text-base font-semibold text-white">Load Pallet</h2>
            <p className="text-xs text-slate-400 mt-0.5">Transfer via A1 to storage bay</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1e2130] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Pallet Number</label>
              <input
                type="text"
                value={palletNumber}
                onChange={(e) => setPalletNumber(e.target.value)}
                placeholder="PAL-2045"
                className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Barcode</label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="BC-9941-X"
                className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Item Name</label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Solar Inverters"
              className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Quantity</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white focus:border-[#5b4ee4] focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Destination Bay</label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white focus:border-[#5b4ee4] focus:outline-none transition-colors"
                required
              >
                <option value="" disabled>Select bay</option>
                {freeLocations
                  .filter((l) => !l.is_transfer_point && !l.is_occupied)
                  .map((loc) => (
                    <option key={loc.code} value={loc.code}>
                      {loc.code}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#232638] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-[#2d3147] bg-[#1e2130] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || freeLocations.length === 0}
              className="rounded-lg bg-[#5b4ee4] px-4 py-2 text-xs font-medium text-white hover:bg-[#6a5df2] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Loading...' : 'Confirm Load'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
