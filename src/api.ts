import { User, Location, Shuttle, DashboardData, LoadPalletPayload } from './types';

const API_BASE = (((import.meta as any).env?.VITE_API_BASE_URL as string) || 'http://127.0.0.1:8000').replace(/\/+$/, '');

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('wms_access_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });

  if (response.status === 401 && !endpoint.includes('/api/auth/login/')) {
    localStorage.removeItem('wms_access_token');
    localStorage.removeItem('wms_user');
    window.dispatchEvent(new Event('wms_auth_logout'));
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMsg = data.detail || data.message || Object.values(data).flat().join(', ') || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }
  return data as T;
}

export const api = {
  // Auth
  async login(username: string, password: string): Promise<{ access: string; refresh: string; user: User }> {
    const data = await request<{ access: string; refresh: string; user: User }>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('wms_access_token', data.access);
    localStorage.setItem('wms_user', JSON.stringify(data.user));
    return data;
  },

  async getMe(): Promise<User> {
    return request<User>('/api/auth/me/');
  },

  logout() {
    localStorage.removeItem('wms_access_token');
    localStorage.removeItem('wms_user');
    window.dispatchEvent(new Event('wms_auth_logout'));
  },

  // Warehouse Floor
  async getLocations(): Promise<Location[]> {
    return request<Location[]>('/api/locations/');
  },

  async loadPallet(payload: LoadPalletPayload): Promise<{ message: string; location: Location }> {
    return request<{ message: string; location: Location }>(`/api/locations/${payload.destination}/load/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async unloadPallet(code: string): Promise<{ message: string; location: Location }> {
    return request<{ message: string; location: Location }>(`/api/locations/${code}/unload/`, {
      method: 'POST',
    });
  },

  // Shuttle
  async getShuttle(): Promise<Shuttle> {
    return request<Shuttle>('/api/shuttle/');
  },

  // Auditor Dashboard
  async getDashboard(): Promise<DashboardData> {
    return request<DashboardData>('/api/dashboard/');
  },

  // User Administration (Admin)
  async getUsers(): Promise<User[]> {
    return request<User[]>('/api/auth/users/');
  },

  async createUser(payload: { username: string; email?: string; password: string; role: string }): Promise<User> {
    return request<User>('/api/auth/users/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateUser(id: number, payload: Partial<{ username: string; email: string; role: string; is_active: boolean; password?: string }>): Promise<User> {
    return request<User>(`/api/auth/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deactivateUser(id: number): Promise<{ detail: string }> {
    return request<{ detail: string }>(`/api/auth/users/${id}/`, {
      method: 'DELETE',
    });
  },
};
