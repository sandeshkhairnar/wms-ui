import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './components/Login';
import { Navbar } from './components/Navbar';
import { WarehouseMap } from './components/WarehouseMap';
import { ShuttleStatus } from './components/ShuttleStatus';
import { AuditorDashboard } from './components/AuditorDashboard';
import { UserAdmin } from './components/UserAdmin';
import { RefreshCw } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { isAuthenticated, loading, isAdmin, isAuditor } = useAuth();
  const [currentTab, setCurrentTab] = useState<'map' | 'shuttle' | 'dashboard' | 'users'>('map');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d0e14]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-[#5b4ee4]" />
          <p className="text-xs font-medium text-slate-400">Loading console...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0d0e14] text-slate-100">
      <Navbar currentTab={currentTab} onSelectTab={setCurrentTab} />

      <main className="flex-1 pb-12">
        {currentTab === 'map' && <WarehouseMap />}
        {currentTab === 'shuttle' && <ShuttleStatus />}
        {currentTab === 'dashboard' && (isAuditor || isAdmin) && <AuditorDashboard />}
        {currentTab === 'users' && isAdmin && <UserAdmin />}
      </main>

    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
