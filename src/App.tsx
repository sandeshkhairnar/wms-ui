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
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-semibold text-slate-600">Loading Floor Control System...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar currentTab={currentTab} onSelectTab={setCurrentTab} />

      <main className="flex-1 pb-12">
        {currentTab === 'map' && <WarehouseMap />}
        {currentTab === 'shuttle' && <ShuttleStatus />}
        {currentTab === 'dashboard' && (isAuditor || isAdmin) && <AuditorDashboard />}
        {currentTab === 'users' && isAdmin && <UserAdmin />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
        IIT Bombay Full-Stack Assessment • 5×5 Automated Shuttle Floor Console
      </footer>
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
