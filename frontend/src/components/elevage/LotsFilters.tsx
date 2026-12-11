'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { SPECIES_CATEGORIES, getSpeciesMeta } from '@/lib/species';

interface Lot {
  species: string;
}

export default function LotsFilters({ lots }: { lots: Lot[] }) {
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');

  const countByCategory = SPECIES_CATEGORIES.map((c) => {
    if (c.value === 'all') return { ...c, count: lots.length };
    return {
      ...c,
      count: lots.filter((l) => getSpeciesMeta(l.species).category === c.value).length,
    };
  });

  const handleFilter = (cat: string, q: string) => {
    const cards = document.querySelectorAll<HTMLElement>('#lots-grid > *');
    cards.forEach((card) => {
      const species = card.getAttribute('data-species') || '';
      const name = card.getAttribute('data-name') || '';
      const catMeta = getSpeciesMeta(species).category;
      const matchCat = cat === 'all' || catMeta === cat;
      const matchQuery = q === '' || name.toLowerCase().includes(q.toLowerCase());
      card.style.display = matchCat && matchQuery ? '' : 'none';
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {countByCategory.map((c) => (
            <button
              key={c.value}
              onClick={() => {
                setActiveCat(c.value);
                handleFilter(c.value, query);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeCat === c.value
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-emerald-300'
              }`}
            >
              {c.label}
              <span
                className={`ml-2 text-xs px-1.5 py-0.5 rounded ${
                  activeCat === c.value ? 'bg-white/20' : 'bg-stone-100 text-stone-600'
                }`}
              >
                {c.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            type="search"
            placeholder="Rechercher un lot..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              handleFilter(activeCat, e.target.value);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
          />
        </div>
      </div>
    </div>
  );
}