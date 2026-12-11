'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Receipt, ArrowRight } from 'lucide-react';
import { getSaleStatusMeta, formatXOF, formatDate } from '@/lib/ventes-types';

interface Sale {
  id: string;
  number: string;
  date: string;
  dueDate: string | null;
  total: number;
  paidAmount: number;
  status: string;
  client: { id: string; name: string; phone: string | null } | null;
  _count: { lines: number };
}

export default function SalesList({ sales }: { sales: Sale[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const filtered = sales.filter((s) => {
    const matchStatus = status === 'all' || s.status === status;
    const matchQuery =
      query === '' ||
      s.number.toLowerCase().includes(query.toLowerCase()) ||
      (s.client?.name || '').toLowerCase().includes(query.toLowerCase());
    return matchStatus && matchQuery;
  });

  const statuses = ['all', 'pending', 'partial', 'paid', 'cancelled'];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {statuses.map((s) => {
            const count = s === 'all' ? sales.length : sales.filter((x) => x.status === s).length;
            const label = s === 'all' ? 'Toutes' : getSaleStatusMeta(s).label;
            return (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  status === s
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Numero ou client..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Receipt size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune vente</h3>
          <p className="text-sm text-stone-500">
            {sales.length === 0
              ? 'Creez votre premiere vente pour commencer.'
              : 'Essayez un autre filtre.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((sale) => {
            const statusMeta = getSaleStatusMeta(sale.status);
            const remaining = sale.total - sale.paidAmount;
            return (
              <Link
                key={sale.id}
                href={`/dashboard/ventes/${sale.id}`}
                className="flex items-center gap-4 p-4 hover:bg-stone-50 transition-colors group"
              >
                <div className={`w-11 h-11 rounded-xl ${statusMeta.color} border flex items-center justify-center shrink-0`}>
                  <Receipt size={20} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-stone-900 font-mono group-hover:text-emerald-700 transition-colors">
                      {sale.number}
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">
                    {sale.client?.name || 'Client anonyme'} · {formatDate(sale.date)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-stone-900">{formatXOF(sale.total)}</p>
                  {remaining > 0 && (
                    <p className="text-[10px] text-rose-600 font-medium">
                      Reste: {formatXOF(remaining)}
                    </p>
                  )}
                </div>

                <ArrowRight size={16} className="text-stone-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}