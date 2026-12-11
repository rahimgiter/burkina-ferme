'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, User, ArrowRight, Phone, Mail } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  _count: { sales: number };
}

export default function ClientsList({ clients }: { clients: Client[] }) {
  const [query, setQuery] = useState('');

  const filtered = clients.filter(
    (c) =>
      query === '' ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      (c.phone || '').includes(query),
  );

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
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun client</h3>
          <p className="text-sm text-stone-500">
            {clients.length === 0
              ? 'Creez votre premier client pour commencer.'
              : 'Essayez une autre recherche.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-100">
          {filtered.map((client) => (
            <Link
              key={client.id}
              href={`/dashboard/clients/${client.id}`}
              className="p-4 hover:bg-stone-50 transition-colors block group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-stone-900 truncate group-hover:text-emerald-700 transition-colors">
                    {client.name}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-1">
                    {client.phone && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                        <Phone size={10} />
                        {client.phone}
                      </span>
                    )}
                    {client.email && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500 truncate">
                        <Mail size={10} />
                        {client.email}
                      </span>
                    )}
                  </div>
                  {client.address && (
                    <p className="text-xs text-stone-400 mt-1 truncate">{client.address}</p>
                  )}
                  <p className="text-xs text-emerald-600 font-medium mt-2">
                    {client._count.sales} vente(s)
                  </p>
                </div>
                <ArrowRight size={16} className="text-stone-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}