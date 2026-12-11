'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, Mail, Phone, CheckCircle2, XCircle, Clock, UserPlus, Loader2, X } from 'lucide-react';

interface DemoRequest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  farmName: string | null;
  farmType: string | null;
  message: string | null;
  status: string;
  notes: string | null;
  handledAt: string | null;
  createdAt: string;
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  pending: { label: 'En attente', color: 'bg-amber-100 text-amber-700' },
  contacted: { label: 'Contacte', color: 'bg-blue-100 text-blue-700' },
  converted: { label: 'Converti', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejete', color: 'bg-stone-100 text-stone-600' },
};

export default function DemoRequestsList({ requests }: { requests: DemoRequest[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState<string | null>(null);
  const [convertResult, setConvertResult] = useState<{ email: string; tempPassword: string; tenantSlug: string } | null>(null);
  const [selected, setSelected] = useState<DemoRequest | null>(null);

  const filtered = filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/proxy/admin/demo-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  const convert = async (id: string) => {
    if (!confirm('Creer un compte client a partir de cette demande ?')) return;
    setUpdating(id);
    try {
      const res = await fetch(`/api/proxy/admin/demo-requests/${id}/convert`, {
        method: 'POST',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.message || 'Erreur');
        return;
      }
      const data = await res.json();
      setConvertResult(data.credentials);
      router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  const counts = {
    all: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    contacted: requests.filter((r) => r.status === 'contacted').length,
    converted: requests.filter((r) => r.status === 'converted').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex gap-2 overflow-x-auto">
          {[
            { value: 'all', label: 'Toutes' },
            { value: 'pending', label: 'En attente' },
            { value: 'contacted', label: 'Contactees' },
            { value: 'converted', label: 'Converties' },
            { value: 'rejected', label: 'Rejetees' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filter === f.value
                  ? 'bg-amber-600 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {f.label} ({counts[f.value as keyof typeof counts]})
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={28} className="text-stone-400" />
            </div>
            <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune demande</h3>
            <p className="text-sm text-stone-500">Les demandes via la landing apparaitront ici.</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((req) => {
              const meta = STATUS_META[req.status] || STATUS_META.pending;
              const isUpdating = updating === req.id;

              return (
                <div key={req.id} className="p-4 hover:bg-stone-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {req.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-bold text-stone-900">{req.fullName}</p>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.color}`}>
                          {meta.label}
                        </span>
                      </div>
                      {req.farmName && (
                        <p className="text-xs text-stone-600">
                          <strong>{req.farmName}</strong>
                          {req.farmType && ` · ${req.farmType}`}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Mail size={10} /> {req.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone size={10} /> {req.phone}
                        </span>
                      </div>
                      {req.message && (
                        <p className="text-xs text-stone-600 mt-2 line-clamp-2 italic">"{req.message}"</p>
                      )}
                      <p className="text-[10px] text-stone-400 mt-1 flex items-center gap-1">
                        <Clock size={10} /> Recue le{' '}
                        {new Date(req.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      {req.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(req.id, 'contacted')}
                            disabled={isUpdating}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle2 size={10} /> Contacte
                          </button>
                          <button
                            onClick={() => updateStatus(req.id, 'rejected')}
                            disabled={isUpdating}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors disabled:opacity-50"
                          >
                            <XCircle size={10} /> Rejeter
                          </button>
                        </>
                      )}
                      {(req.status === 'contacted' || req.status === 'pending') && (
                        <button
                          onClick={() => convert(req.id)}
                          disabled={isUpdating}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 size={10} className="animate-spin" /> : <UserPlus size={10} />}
                          Convertir
                        </button>
                      )}
                      {req.status === 'converted' && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                          <CheckCircle2 size={10} /> Client cree
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal resultat conversion */}
      {convertResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <CheckCircle2 size={20} className="text-emerald-600" />
                Client cree avec succes
              </h3>
              <button onClick={() => setConvertResult(null)} className="p-1 rounded hover:bg-stone-100">
                <X size={20} className="text-stone-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-stone-600">
                Transmettez ces identifiants au client. Il pourra se connecter et changer son mot de passe.
              </p>
              <div className="p-4 bg-stone-50 rounded-lg space-y-2 font-mono text-sm">
                <div>
                  <span className="text-xs text-stone-500 block">Email</span>
                  <p className="font-bold text-stone-900">{convertResult.email}</p>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block">Mot de passe temporaire</span>
                  <p className="font-bold text-emerald-700">{convertResult.tempPassword}</p>
                </div>
                <div>
                  <span className="text-xs text-stone-500 block">Slug (identifiant client)</span>
                  <p className="font-bold text-stone-900">{convertResult.tenantSlug}</p>
                </div>
              </div>
              <button
                onClick={() => setConvertResult(null)}
                className="w-full px-4 py-2.5 rounded-lg bg-stone-900 text-white font-medium hover:bg-stone-800 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}