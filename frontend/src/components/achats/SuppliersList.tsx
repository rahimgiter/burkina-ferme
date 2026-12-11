'use client';

import { useState } from 'react';
import { Search, Truck, Phone, Mail, MapPin } from 'lucide-react';

interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  category: string | null;
  notes: string | null;
  _count: { purchaseOrders: number };
}

export default function SuppliersList({ suppliers }: { suppliers: Supplier[] }) {
  const [query, setQuery] = useState('');

  const filtered = suppliers.filter(
    (s) =>
      query === '' ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      (s.phone || '').includes(query),
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100">
        <div className="relative sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Rechercher un fournisseur..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Truck size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun fournisseur</h3>
          <p className="text-sm text-stone-500">
            {suppliers.length === 0 ? 'Creez votre premier fournisseur.' : 'Essayez une autre recherche.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-100">
          {filtered.map((sup) => (
            <div key={sup.id} className="p-4 hover:bg-stone-50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white shrink-0">
                  <Truck size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-sm font-bold text-stone-900 truncate">{sup.name}</p>
                    {sup.category && (
                      <span className="px-1.5 py-0.5 bg-stone-100 text-stone-600 text-[10px] font-medium rounded">
                        {sup.category}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1">
                    {sup.phone && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                        <Phone size={10} />
                        {sup.phone}
                      </span>
                    )}
                    {sup.email && (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500 truncate">
                        <Mail size={10} />
                        {sup.email}
                      </span>
                    )}
                  </div>
                  {sup.address && (
                    <p className="text-xs text-stone-400 mt-1 truncate flex items-center gap-1">
                      <MapPin size={10} />
                      {sup.address}
                    </p>
                  )}
                  <p className="text-xs text-emerald-600 font-medium mt-2">
                    {sup._count.purchaseOrders} commande(s)
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}