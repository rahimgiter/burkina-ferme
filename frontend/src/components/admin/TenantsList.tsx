'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Building2, ArrowRight, Ban, CheckCircle2, Loader2 } from 'lucide-react';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  owner: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  } | null;
  counts: { users: number; exploitations: number };
}

export default function TenantsList({ tenants }: { tenants: Tenant[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const filtered = tenants.filter(
    (t) =>
      query === '' ||
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.slug.toLowerCase().includes(query.toLowerCase()) ||
      (t.owner?.email || '').toLowerCase().includes(query.toLowerCase()),
  );

  const toggleStatus = async (tenant: Tenant) => {
    setUpdating(tenant.id);
    try {
      const newStatus = tenant.status === 'active' ? 'suspended' : 'active';
      const res = await fetch(`/api/proxy/admin/tenants/${tenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100">
        <div className="relative sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Rechercher un client..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun client</h3>
          <p className="text-sm text-stone-500">
            {tenants.length === 0 ? 'Créez votre premier client.' : 'Essayez une autre recherche.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((tenant) => {
            const isActive = tenant.status === 'active';
            const isUpdating = updating === tenant.id;

            return (
              <div key={tenant.id} className="p-4 hover:bg-stone-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {tenant.name.substring(0, 2).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-sm font-bold text-stone-900">{tenant.name}</p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {isActive ? 'Actif' : 'Suspendu'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 font-mono">{tenant.slug}</p>
                    {tenant.owner && (
                      <p className="text-xs text-stone-600 mt-1">
                        {tenant.owner.firstName} {tenant.owner.lastName} · {tenant.owner.email}
                      </p>
                    )}
                    <p className="text-xs text-stone-400 mt-1">
                      {tenant.counts.users} utilisateur(s) · {tenant.counts.exploitations} exploitation(s) · Inscrit le{' '}
                      {new Date(tenant.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => toggleStatus(tenant)}
                      disabled={isUpdating}
                      className={`p-2 rounded-lg transition-colors ${
                        isActive
                          ? 'text-rose-600 hover:bg-rose-50'
                          : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                      title={isActive ? 'Suspendre' : 'Activer'}
                    >
                      {isUpdating ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : isActive ? (
                        <Ban size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}