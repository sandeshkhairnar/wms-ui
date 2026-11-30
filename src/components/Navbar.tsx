import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Warehouse, Cpu, BarChart3, Users, LogOut, Menu, X, Shield, Wrench, Eye } from 'lucide-react';

interface NavbarProps {
  currentTab: 'map' | 'shuttle' | 'dashboard' | 'users';
  onSelectTab: (tab: 'map' | 'shuttle' | 'dashboard' | 'users') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onSelectTab }) => {
  const { user, logout, isAdmin, isAuditor, isTechnician } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-800">
          <Shield className="h-3 w-3" /> Admin
        </span>
      );
    }
    if (isAuditor) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
          <Eye className="h-3 w-3" /> Auditor (Read-only)
        </span>
      );
    }
    if (isTechnician) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          <Wrench className="h-3 w-3" /> Technician
        </span>
      );
    }
    return null;
  };

  const navItems = [
    { id: 'map' as const, label: 'Warehouse Floor', icon: Warehouse, visible: true },
    { id: 'shuttle' as const, label: 'Shuttle Status', icon: Cpu, visible: true },
    { id: 'dashboard' as const, label: 'Auditor Dashboard', icon: BarChart3, visible: isAuditor || isAdmin },
    { id: 'users' as const, label: 'User Administration', icon: Users, visible: isAdmin },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Warehouse className="h-6 w-6" />
          </div>
          <div>
            <span className="text-base font-bold text-slate-900 tracking-tight">IITB WMS</span>
            <span className="hidden sm:inline-block ml-2 text-xs text-slate-500 font-medium border-l border-slate-300 pl-2">
              5×5 Automated Floor
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.filter((i) => i.visible).map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex flex-col items-end text-right">
            <span className="text-sm font-semibold text-slate-800">{user?.username}</span>
            {getRoleBadge()}
          </div>
          <button
            onClick={logout}
            title="Log out"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          {getRoleBadge()}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mb-3 border-b border-slate-100 pb-2">
            <p className="text-xs text-slate-500">Signed in as</p>
            <p className="text-sm font-bold text-slate-800">{user?.username}</p>
          </div>
          <div className="flex flex-col gap-1">
            {navItems.filter((i) => i.visible).map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={logout}
              className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
