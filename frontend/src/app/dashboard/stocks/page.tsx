import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import StocksStats from '@/components/stocks/StocksStats';
import ItemsList from '@/components/stocks/ItemsList';
import CreateItemButton from '@/components/stocks/CreateItemButton';
import MovementButton from '@/components/stocks/MovementButton';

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

interface Stats {
  totalItems: number;
  lowStockItems: number;
  totalValue: number;
  recentMovements: number;
}

async function fetchData(): Promise<{ items: Item[]; stats: Stats | null }> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { items: [], stats: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [itemsRes, statsRes] = await Promise.all([
      fetch(`${base}/stocks/items`, { headers, cache: 'no-store' }),
      fetch(`${base}/stocks/stats`, { headers, cache: 'no-store' }),
    ]);
    return {
      items: itemsRes.ok ? await itemsRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
    };
  } catch {
    return { items: [], stats: null };
  }
}

export default async function StocksPage() {
  const { items, stats } = await fetchData();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Stocks</h1>
            <p className="text-stone-500 mt-1">
              Articles, mouvements et alertes de seuil
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <MovementButton items={items} />
            <CreateItemButton />
          </div>
        </div>
      </div>

      {stats && (
        <StocksStats
          totalItems={stats.totalItems}
          lowStockItems={stats.lowStockItems}
          totalValue={stats.totalValue}
          recentMovements={stats.recentMovements}
        />
      )}

      <ItemsList items={items} />
    </div>
  );
}