import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Warehouse, Cpu, BarChart3, Users, LogOut, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentTab: 'map' | 'shuttle' | 'dashboard' | 'users';
  onSelectTab: (tab: 'map' | 'shuttle' | 'dashboard' | 'users') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onSelectTab }) => {
  const { user, logout, isAdmin, isAuditor, isTechnician } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleLabel = isAdmin ? 'Admin' : isAuditor ? 'Auditor (Read-only)' : isTechnician ? 'Technician' : '';

  const navItems = [
    { id: 'map' as const, label: 'Floor Map', icon: Warehouse, visible: true },
    { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3, visible: isAuditor || isAdmin },
    { id: 'shuttle' as const, label: 'Shuttle', icon: Cpu, visible: true },
    { id: 'users' as const, label: 'Users', icon: Users, visible: isAdmin },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#232638] bg-[#0d0e14]/95 backdrop-blur-md">
      <div className="mx-auto flex md:grid md:grid-cols-[1fr_auto_1fr] h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0 justify-self-start">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5b4ee4] text-white">
            <Warehouse className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">
            WMS
          </span>
        </div>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-xl bg-[#1e2130] p-1 border border-[#2d3147] justify-self-center">
          {navItems.filter((i) => i.visible).map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${isActive
                  ? 'bg-[#5b4ee4] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User & Sign Out */}
        <div className="hidden md:flex items-center gap-3 shrink-0 justify-self-end">
          <div className="text-right leading-tight">
            <span className="block text-xs font-medium text-slate-200">{user?.username}</span>
            <span className="block text-[11px] text-slate-400">{roleLabel}</span>
          </div>

          <button
            onClick={logout}
            title="Sign out"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2d3147] bg-[#1e2130] text-slate-400 hover:border-rose-500/40 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden items-center gap-2">
          <span className="text-xs text-slate-400">{roleLabel}</span>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-[#2d3147] bg-[#1e2130] p-2 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-b border-[#232638] bg-[#141621] px-4 py-3 md:hidden">
          <div className="mb-3 border-b border-[#232638] pb-2">
            <p className="text-xs font-medium text-white">{user?.username}</p>
            <p className="text-[11px] text-slate-400">{roleLabel}</p>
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
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${isActive
                    ? 'bg-[#5b4ee4] text-white'
                    : 'text-slate-300 hover:bg-white/5'
                    }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={logout}
              className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
