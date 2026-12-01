import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { User, Role } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserPlus, AlertCircle, CheckCircle2, UserX, KeyRound, RefreshCw } from 'lucide-react';

export const UserAdmin: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<Role>('technician');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [resetModalUser, setResetModalUser] = useState<User | null>(null);
  const [resetPassword, setResetPassword] = useState('');

  const fetchUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch user list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword) {
      setError('Username and password are required.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await api.createUser({
        username: newUsername.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });
      setNotification({ message: `User '${newUsername}' created.`, type: 'success' });
      setIsModalOpen(false);
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to create user.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async (id: number, username: string) => {
    if (id === currentUser?.id) {
      alert('You cannot deactivate your own active account.');
      return;
    }
    if (!window.confirm(`Remove access for '${username}'?`)) {
      return;
    }
    try {
      await api.deactivateUser(id);
      setNotification({ message: `Access removed for '${username}'.`, type: 'success' });
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to deactivate user.');
    }
  };

  const handleRoleChange = async (user: User, newRoleValue: Role) => {
    try {
      await api.updateUser(user.id, { role: newRoleValue });
      setNotification({ message: `Updated ${user.username} to ${newRoleValue}.`, type: 'success' });
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to update user role.');
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser || !resetPassword) return;
    try {
      await api.updateUser(resetModalUser.id, { password: resetPassword });
      setNotification({ message: `Password updated for ${resetModalUser.username}.`, type: 'success' });
      setResetModalUser(null);
      setResetPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Users</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Manage accounts, roles, and passwords
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5b4ee4] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6a5df2] transition-colors cursor-pointer"
        >
          <UserPlus className="h-3.5 w-3.5" />
          New User
        </button>
      </div>

      {notification && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            notification.type === 'success'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">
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

      {/* Users Table */}
      <div className="rounded-2xl border border-[#26293b] bg-[#141621] p-5 sm:p-6">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <RefreshCw className="h-5 w-5 animate-spin text-[#5b4ee4]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1e2130] text-slate-400 font-medium border-b border-[#2d3147]">
                <tr>
                  <th className="py-2.5 px-4 rounded-tl-lg">Username</th>
                  <th className="py-2.5 px-4">Email</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right rounded-tr-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232638] text-slate-300">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#1e2130]/60 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-white">{u.username}</td>
                    <td className="py-3.5 px-4 text-slate-400">{u.email || '—'}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value as Role)}
                        disabled={u.id === currentUser?.id}
                        className="rounded-lg border border-[#2d3147] bg-[#1e2130] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#5b4ee4] focus:outline-none disabled:opacity-60"
                      >
                        <option value="admin">Admin</option>
                        <option value="auditor">Auditor (Read-only)</option>
                        <option value="technician">Technician</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.is_active !== false ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                          <span className="h-1.5 w-1.5 rounded-sm bg-emerald-400" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-rose-400 font-medium">
                          <span className="h-1.5 w-1.5 rounded-sm bg-rose-400" />
                          Disabled
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setResetModalUser(u);
                          setResetPassword('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#2d3147] bg-[#1e2130] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
                        title="Reset Password"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Password
                      </button>
                      {u.id !== currentUser?.id && u.is_active !== false && (
                        <button
                          onClick={() => handleDeactivate(u.id, u.username)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-[#1e2130] px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                          title="Remove Access"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#26293b] bg-[#141621] p-6 shadow-2xl text-slate-100">
            <h2 className="text-base font-semibold text-white">New User</h2>
            <p className="text-xs text-slate-400 mt-0.5">Create staff account and assign role</p>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="john_tech"
                  className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as Role)}
                  className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white focus:border-[#5b4ee4] focus:outline-none"
                >
                  <option value="technician">Technician</option>
                  <option value="auditor">Auditor (Read-only)</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2.5 pt-4 border-t border-[#232638]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-[#2d3147] bg-[#1e2130] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-[#5b4ee4] px-4 py-2 text-xs font-medium text-white hover:bg-[#6a5df2] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[#26293b] bg-[#141621] p-6 shadow-2xl text-slate-100">
            <h2 className="text-base font-semibold text-white">Reset Password</h2>
            <p className="text-xs text-slate-400 mt-0.5">User: {resetModalUser.username}</p>

            <form onSubmit={handleResetPasswordSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full rounded-lg border border-[#2d3147] bg-[#1e2130] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#5b4ee4] focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#232638]">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="rounded-lg border border-[#2d3147] bg-[#1e2130] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#5b4ee4] px-4 py-2 text-xs font-medium text-white hover:bg-[#6a5df2] cursor-pointer"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
