import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft, Plus, Truck } from 'lucide-react';
import AchatsStats from '@/components/achats/AchatsStats';
import PurchaseOrdersList from '@/components/achats/PurchaseOrdersList';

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

interface Stats {
  totalPurchases: number;
  monthPurchases: number;
  countDraft: number;
  countSent: number;
  countPartial: number;
  countReceived: number;
  count: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { orders: [], stats: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [ordRes, statsRes] = await Promise.all([
      fetch(`${base}/achats`, { headers, cache: 'no-store' }),
      fetch(`${base}/achats/stats`, { headers, cache: 'no-store' }),
    ]);
    return {
      orders: ordRes.ok ? await ordRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
    };
  } catch {
    return { orders: [], stats: null };
  }
}

export default async function AchatsPage() {
  const { orders, stats } = await fetchData();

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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Achats</h1>
            <p className="text-stone-500 mt-1">
              Commandes fournisseurs et receptions
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <Link
              href="/dashboard/fournisseurs"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-stone-300 hover:border-emerald-400 hover:bg-emerald-50 text-stone-700 text-sm font-semibold transition-all"
            >
              <Truck size={16} />
              Fournisseurs
            </Link>
            <Link
              href="/dashboard/achats/nouvelle"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20"
            >
              <Plus size={16} />
              Nouvelle commande
            </Link>
          </div>
        </div>
      </div>

      {stats && (
        <AchatsStats
          totalPurchases={stats.totalPurchases}
          monthPurchases={stats.monthPurchases}
          countSent={stats.countSent}
          countPartial={stats.countPartial}
          countReceived={stats.countReceived}
        />
      )}

      <PurchaseOrdersList orders={orders} />
    </div>
  );
}