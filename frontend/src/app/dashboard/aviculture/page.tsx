import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft, Egg, TrendingUp, Package, ShoppingCart, Plus } from 'lucide-react';
import AvicultureStats from '@/components/aviculture/AvicultureStats';
import ProductionChartAviculture from '@/components/aviculture/ProductionChartAviculture';
import PoultryLotsList from '@/components/aviculture/PoultryLotsList';
import RecentCollections from '@/components/aviculture/RecentCollections';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  productionType: string;
  currentCount: number;
  initialCount: number;
  isActive: boolean;
  site: { id: string; name: string } | null;
}

interface Collection {
  id: string;
  date: string;
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  forIncubation: number;
  sold: number;
  lot: { id: string; name: string; code: string };
}

interface Stats {
  days: number;
  totalEggs: number;
  avgPerDay: number;
  layingRate: number;
  commercializable: number;
  series: { date: string; eggs: number }[];
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { lots: [], collections: [], stats: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [lotsRes, collectionsRes, statsRes] = await Promise.all([
      fetch(`${base}/aviculture/lots`, { headers, cache: 'no-store' }),
      fetch(`${base}/aviculture/collections?limit=10`, { headers, cache: 'no-store' }),
      fetch(`${base}/aviculture/stats?days=7`, { headers, cache: 'no-store' }),
    ]);

    return {
      lots: lotsRes.ok ? await lotsRes.json() : [],
      collections: collectionsRes.ok ? await collectionsRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
    };
  } catch {
    return { lots: [], collections: [], stats: null };
  }
}

export default async function AviculturePage() {
  const { lots, collections, stats } = await fetchData();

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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Aviculture & Ponte</h1>
            <p className="text-stone-500 mt-1">
              Saisissez la ponte quotidienne et suivez vos indicateurs
            </p>
          </div>
          <Link
            href="/dashboard/aviculture/ponte"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20 self-start"
          >
            <Plus size={18} />
            Saisir la ponte
          </Link>
        </div>
      </div>

      {stats && (
        <AvicultureStats
          totalEggs={stats.totalEggs}
          avgPerDay={stats.avgPerDay}
          layingRate={stats.layingRate}
          commercializable={stats.commercializable}
        />
      )}

      {stats && stats.series.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-stone-900">Production d&apos;œufs</h2>
              <p className="text-sm text-stone-500">7 derniers jours</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span className="text-stone-600">Œufs collectés</span>
            </div>
          </div>
          <ProductionChartAviculture series={stats.series} />
          <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-stone-500">Total 7j</p>
              <p className="text-lg font-bold text-stone-900">
                {stats.totalEggs.toLocaleString('fr-FR')}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Moyenne/jour</p>
              <p className="text-lg font-bold text-stone-900">
                {stats.avgPerDay.toLocaleString('fr-FR')}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Taux de ponte</p>
              <p className="text-lg font-bold text-emerald-600">{stats.layingRate}%</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PoultryLotsList lots={lots} />
        <RecentCollections collections={collections} />
      </div>
    </div>
  );
}