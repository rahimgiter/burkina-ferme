'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Receipt, ArrowRight, Truck, Package } from 'lucide-react';
import { getPurchaseStatusMeta, formatXOF, formatDate } from '@/lib/achats-types';

interface PurchaseOrder {
  id: string;
  number: string;
  date: string;
  expectedDate: string | null;
  total: number;
  status: string;
  supplier: { id: string; name: string } | null;
  _count: { lines: number; receptions: number };
}

export default function PurchaseOrdersList({ orders }: { orders: PurchaseOrder[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const filtered = orders.filter((o) => {
    const matchStatus = status === 'all' || o.status === status;
    const matchQuery =
      query === '' ||
      o.number.toLowerCase().includes(query.toLowerCase()) ||
      (o.supplier?.name || '').toLowerCase().includes(query.toLowerCase());
    return matchStatus && matchQuery;
  });

  const statuses = ['all', 'draft', 'sent', 'partial', 'received', 'cancelled'];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {statuses.map((s) => {
            const count = s === 'all' ? orders.length : orders.filter((x) => x.status === s).length;
            const label = s === 'all' ? 'Toutes' : getPurchaseStatusMeta(s).label;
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
            placeholder="Numero ou fournisseur..."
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
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune commande</h3>
          <p className="text-sm text-stone-500">
            {orders.length === 0
              ? 'Creez votre premiere commande fournisseur.'
              : 'Essayez un autre filtre.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((order) => {
            const statusMeta = getPurchaseStatusMeta(order.status);
            return (
              <Link
                key={order.id}
                href={`/dashboard/achats/${order.id}`}
                className="flex items-center gap-4 p-4 hover:bg-stone-50 transition-colors group"
              >
                <div className={`w-11 h-11 rounded-xl ${statusMeta.color} border flex items-center justify-center shrink-0`}>
                  <Receipt size={20} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-stone-900 font-mono group-hover:text-emerald-700 transition-colors">
                      {order.number}
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">
                    {order.supplier?.name || 'Sans fournisseur'} · {formatDate(order.date)}
                    {order._count.receptions > 0 && ` · ${order._count.receptions} reception(s)`}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-stone-900">{formatXOF(order.total)}</p>
                  <p className="text-[10px] text-stone-500">{order._count.lines} ligne(s)</p>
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