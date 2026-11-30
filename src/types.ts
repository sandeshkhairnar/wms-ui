export type Role = 'admin' | 'auditor' | 'technician';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  is_active?: boolean;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  is_in_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: number;
  code: string;
  row: number;
  col: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: Pallet | null;
}

export interface Shuttle {
  id: number;
  identifier: string;
  status: string;
  battery_percentage: number;
  updated_at: string;
}

export interface OccupancyHistoryDay {
  id: number;
  date: string;
  occupied_count: number;
  free_count: number;
  total_capacity: number;
}

export interface DashboardData {
  metrics: {
    total_storage_locations: number;
    occupied_count: number;
    free_count: number;
    occupancy_rate_percentage: number;
    total_stored_items: number;
  };
  history_last_7_days: OccupancyHistoryDay[];
  pallets_inspection: {
    location: string;
    pallet_number: string;
    barcode: string;
    item_name: string;
    quantity: number;
    loaded_at: string;
  }[];
}

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  destination: string;
}
