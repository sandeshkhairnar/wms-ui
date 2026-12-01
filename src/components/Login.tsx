import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Eye, EyeOff, Package } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await login(username.trim(), password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please verify your login details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0d0e14] flex flex-col items-center justify-center px-4 py-12 antialiased text-slate-100 font-sans overflow-hidden">

      {/* Top Subtle Fading Grid Background */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] flex justify-center overflow-hidden"
        style={{
          maskImage: 'radial-gradient(ellipse 68% 75% at 50% 25%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 68% 75% at 50% 25%, #000 30%, transparent 100%)',
        }}
      >
        <div
          className="relative w-full max-w-3xl h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        >
          <div className="absolute left-[144px] top-[96px] h-[48px] w-[48px] bg-[#5b4ee4]/20 border border-[#5b4ee4]/30 rounded-lg flex items-center justify-center">
            <Package className="h-4 w-4 text-[#8c82ff]" />
          </div>
          <div className="absolute left-[240px] top-[144px] h-[48px] w-[48px] bg-amber-500/15 border border-amber-500/25 rounded-lg" />
          <div className="absolute right-[192px] top-[48px] h-[48px] w-[48px] bg-[#5b4ee4]/30 border border-[#6c5ff5]/40 rounded-lg flex items-center justify-center">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/80" />
          </div>
          <div className="absolute right-[144px] top-[144px] h-[48px] w-[48px] bg-emerald-500/15 border border-emerald-500/25 rounded-lg" />
          <div className="absolute left-[336px] top-[48px] h-[48px] w-[48px] bg-[#5b4ee4]/10 rounded-lg" />
          <div className="absolute right-[288px] top-[144px] h-[48px] w-[48px] bg-[#5b4ee4]/10 rounded-lg" />
        </div>
      </div>

      {/* Centered Minimalist Form */}
      <div className="relative z-10 w-full max-w-[360px]">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            IIT Bombay Warehouse Management
          </h1>
          <p className="text-xs text-slate-400 mt-1.5">
            5×5 Automated Shuttle Floor Console
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full rounded-lg border border-[#2a2e42] bg-[#141621] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none transition-colors"
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-[#2a2e42] bg-[#141621] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none transition-colors"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#5b4ee4] py-2.5 px-4 text-sm font-medium text-white hover:bg-[#6a5df2] focus:outline-none focus:ring-2 focus:ring-[#5b4ee4] focus:ring-offset-2 focus:ring-offset-[#0d0e14] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};
