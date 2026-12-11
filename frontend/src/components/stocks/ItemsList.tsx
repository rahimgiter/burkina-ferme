'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, AlertTriangle, ArrowRight, Package } from 'lucide-react';
import { getCategoryMeta, getUnitLabel, formatXOF } from '@/lib/stock-types';

interface Item {
  id: string;
  reference: string;
  name: string;
  category: string;
  unit: string;
  minStock: number;
  referencePrice: number | null;
  stock: number;
  cmup: number;
  stockValue: number;
  isLow: boolean;
}

export default function ItemsList({ items }: { items: Item[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = items.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const matchQuery =
      query === '' ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.reference.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  const categories = Array.from(new Set(items.map((i) => i.category)));

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          <button
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              category === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Tous ({items.length})
          </button>
          {categories.map((c) => {
            const count = items.filter((i) => i.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  category === c
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {getCategoryMeta(c).label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            placeholder="Rechercher..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">
            Aucun article trouvé
          </h3>
          <p className="text-sm text-stone-500">
            {items.length === 0
              ? 'Commencez par créer votre premier article de stock.'
              : 'Essayez un autre filtre ou une autre recherche.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((item) => {
            const catMeta = getCategoryMeta(item.category);
            return (
              <Link
                key={item.id}
                href={`/dashboard/stocks/${item.id}`}
                className="flex items-center gap-4 p-4 hover:bg-stone-50 transition-colors group"
              >
                <div
                  className={`w-11 h-11 rounded-xl ${catMeta.color} flex items-center justify-center shrink-0 border border-white`}
                >
                  <Package size={20} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-stone-900 truncate group-hover:text-emerald-700 transition-colors">
                      {item.name}
                    </p>
                    {item.isLow && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                        <AlertTriangle size={10} />
                        Seuil
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500">
                    {item.reference} · {catMeta.label}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-base font-bold ${
                      item.isLow ? 'text-rose-600' : 'text-stone-900'
                    }`}
                  >
                    {item.stock} <span className="text-xs font-medium">{getUnitLabel(item.unit)}</span>
                  </p>
                  <p className="text-[10px] text-stone-500">
                    Seuil: {item.minStock} · CMUP: {formatXOF(item.cmup)}
                  </p>
                </div>

                <ArrowRight
                  size={16}
                  className="text-stone-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0"
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}