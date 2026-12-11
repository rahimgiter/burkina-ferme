'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Loader2, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { getRoleMeta, USER_ROLES, formatDate } from '@/lib/settings-types';

interface UserItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export default function UsersTab({ users }: { users: UserItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'employee',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/proxy/settings/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone || undefined,
          role: form.role,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur');
      }
      router.refresh();
      setOpen(false);
      setForm({ email: '', password: '', firstName: '', lastName: '', phone: '', role: 'employee' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (user: UserItem) => {
    if (user.role === 'owner') return;
    setUpdating(user.id);
    try {
      const res = await fetch(`/api/proxy/settings/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.ok) router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  const changeRole = async (user: UserItem, newRole: string) => {
    if (user.role === 'owner') return;
    setUpdating(user.id);
    try {
      const res = await fetch(`/api/proxy/settings/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-stone-900">Utilisateurs</h2>
          <p className="text-sm text-stone-500">{users.length} membre(s) de l&apos;equipe</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Ajouter</span>
        </button>
      </div>

      <div className="divide-y divide-stone-100">
        {users.map((user) => {
          const roleMeta = getRoleMeta(user.role);
          const isOwner = user.role === 'owner';
          const isUpdating = updating === user.id;

          return (
            <div key={user.id} className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-stone-900">
                    {user.firstName} {user.lastName}
                  </p>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleMeta.color}`}>
                    {roleMeta.label}
                  </span>
                  {!user.isActive && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-500">
                      Desactive
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 mt-0.5">{user.email}</p>
                {user.phone && <p className="text-xs text-stone-500">{user.phone}</p>}
                <p className="text-[10px] text-stone-400 mt-1">
                  Derniere connexion : {formatDate(user.lastLoginAt)}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!isOwner && (
                  <>
                    <select
                      value={user.role}
                      onChange={(e) => changeRole(user, e.target.value)}
                      disabled={isUpdating}
                      className="text-xs px-2 py-1 rounded border border-stone-200 focus:border-emerald-500 outline-none bg-white"
                    >
                      {USER_ROLES.filter((r) => r.value !== 'owner').map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => toggleActive(user)}
                      disabled={isUpdating}
                      className={`p-1.5 rounded-lg transition-colors ${
                        user.isActive
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-stone-400 hover:bg-stone-50'
                      }`}
                      title={user.isActive ? 'Desactiver' : 'Activer'}
                    >
                      {isUpdating ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : user.isActive ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}
                    </button>
                  </>
                )}
                {isOwner && (
                  <Shield size={14} className="text-emerald-600" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900">Nouvel utilisateur</h3>
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">Prenom *</label>
                  <input required type="text" value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">Nom *</label>
                  <input required type="text" value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Email *</label>
                <input required type="email" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Mot de passe *</label>
                <input required type="password" minLength={8} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                <p className="text-xs text-stone-500 mt-1">Minimum 8 caracteres</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">Telephone</label>
                  <input type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">Role *</label>
                  <select value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                    {USER_ROLES.filter((r) => r.value !== 'owner').map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
                  Annuler
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Creation...</> : 'Creer l\'utilisateur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}