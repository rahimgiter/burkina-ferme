'use client';

import { useState } from 'react';
import { TrendingDown, TrendingUp, Receipt, Search } from 'lucide-react';
import {
  getExpenseCategoryMeta, getRevenueCategoryMeta, formatXOF, formatDate,
} from '@/lib/finances-types';

interface Expense {
  id: string; date: string; category: string; amount: number; description: string; reference: string | null;
}
interface Revenue {
  id: string; date: string; category: string; amount: number; description: string; reference: string | null;
}

export default function FinancesTabs({ expenses, revenues }: { expenses: Expense[]; revenues: Revenue[] }) {
  const [tab, setTab] = useState<'expenses' | 'revenues'>('expenses');
  const [query, setQuery] = useState('');

  const filteredExp = expenses.filter(
    (e) => query === '' || e.description.toLowerCase().includes(query.toLowerCase()),
  );
  const filteredRev = revenues.filter(
    (r) => query === '' || r.description.toLowerCase().includes(query.toLowerCase()),
  );

  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const totalRev = revenues.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="border-b border-stone-100">
        <div className="flex">
          <button
            onClick={() => setTab('expenses')}
            className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'expenses'
                ? 'text-rose-700 border-b-2 border-rose-500 bg-rose-50/40'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <TrendingDown size={16} />
            Depenses ({expenses.length})
            <span className="ml-2 text-xs opacity-70">{formatXOF(totalExp)}</span>
          </button>
          <button
            onClick={() => setTab('revenues')}
            className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'revenues'
                ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <TrendingUp size={16} />
            Recettes ({revenues.length})
            <span className="ml-2 text-xs opacity-70">{formatXOF(totalRev)}</span>
          </button>
        </div>
      </div>

      <div className="p-3 border-b border-stone-100">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Rechercher une transaction..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {tab === 'expenses' && (
        filteredExp.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            {expenses.length === 0 ? 'Aucune depense enregistree.' : 'Aucun resultat.'}
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredExp.map((e) => {
              const meta = getExpenseCategoryMeta(e.category);
              return (
                <div key={e.id} className="flex items-center gap-3 p-4 hover:bg-stone-50 transition-colors">
                  <div className={`w-10 h-10 rounded-lg ${meta.color} flex items-center justify-center shrink-0`}>
                    <TrendingDown size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{e.description}</p>
                    <p className="text-xs text-stone-500">
                      {meta.label} · {formatDate(e.date)}
                      {e.reference && ` · ${e.reference}`}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-rose-700 shrink-0">
                    -{formatXOF(e.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        )
      )}

      {tab === 'revenues' && (
        filteredRev.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            {revenues.length === 0 ? 'Aucune recette enregistree.' : 'Aucun resultat.'}
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredRev.map((r) => {
              const meta = getRevenueCategoryMeta(r.category);
              return (
                <div key={r.id} className="flex items-center gap-3 p-4 hover:bg-stone-50 transition-colors">
                  <div className={`w-10 h-10 rounded-lg ${meta.color} flex items-center justify-center shrink-0`}>
                    <TrendingUp size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{r.description}</p>
                    <p className="text-xs text-stone-500">
                      {meta.label} · {formatDate(r.date)}
                      {r.reference && ` · ${r.reference}`}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-emerald-700 shrink-0">
                    +{formatXOF(r.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}