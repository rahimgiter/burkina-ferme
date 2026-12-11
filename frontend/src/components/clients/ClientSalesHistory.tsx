'use client';

import Link from 'next/link';
import { Receipt, ArrowRight, Plus } from 'lucide-react';
import { getSaleStatusMeta, formatXOF, formatDate } from '@/lib/ventes-types';

interface Sale {
  id: string;
  number: string;
  date: string;
  total: number;
  paidAmount: number;
  status: string;
}

export default function ClientSalesHistory({
  clientId,
  sales,
}: {
  clientId: string;
  sales: Sale[];
}) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-stone-900">Historique des ventes</h2>
          <p className="text-xs text-stone-500 mt-0.5">{sales.length} vente(s) enregistree(s)</p>
        </div>
      </div>

      {sales.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Receipt size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune vente</h3>
          <p className="text-sm text-stone-500 mb-4">Ce client n&apos;a pas encore de vente enregistree.</p>
          <Link
            href="/dashboard/ventes/nouvelle"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus size={16} />
            Nouvelle vente
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {sales.map((sale) => {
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
                    <p className="text-sm font-bold text-stone-900 font-mono group-hover:text-emerald-700">
                      {sale.number}
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">{formatDate(sale.date)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-stone-900">{formatXOF(sale.total)}</p>
                  {remaining > 0 && (
                    <p className="text-[10px] text-rose-600">Reste: {formatXOF(remaining)}</p>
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