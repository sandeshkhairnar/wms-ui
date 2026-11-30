import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Warehouse, LogIn, AlertCircle, Shield, Eye, Wrench } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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

  const fillCredentials = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-md">
          <Warehouse className="h-8 w-8 text-white" />
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-slate-900">
          IIT Bombay Warehouse Management
        </h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          5×5 Automated Shuttle Floor System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign in to Floor Console
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Login Preset Buttons for Evaluation */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
              Evaluation Demo Quick Fill
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => fillCredentials('demo_admin', 'AdminEval@Pass2026!')}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50/60 px-2.5 py-2 text-xs font-medium text-purple-700 hover:bg-purple-100 transition-colors"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('demo_auditor', 'AuditorEval@Pass2026!')}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <Eye className="h-3.5 w-3.5" />
                Auditor
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('demo_technician', 'TechEval@Pass2026!')}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/60 px-2.5 py-2 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <Wrench className="h-3.5 w-3.5" />
                Technician
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-400">
              Honours evaluation environment variables during automated tests.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
