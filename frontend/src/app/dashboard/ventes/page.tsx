import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import VentesStats from '@/components/ventes/VentesStats';
import SalesList from '@/components/ventes/SalesList';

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

interface Stats {
  totalSales: number;
  totalPaid: number;
  totalPending: number;
  monthSales: number;
  countPaid: number;
  countPartial: number;
  countPending: number;
  count: number;
}

async function fetchData(): Promise<{ sales: Sale[]; stats: Stats | null }> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { sales: [], stats: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [salesRes, statsRes] = await Promise.all([
      fetch(`${base}/ventes`, { headers, cache: 'no-store' }),
      fetch(`${base}/ventes/stats`, { headers, cache: 'no-store' }),
    ]);
    return {
      sales: salesRes.ok ? await salesRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
    };
  } catch {
    return { sales: [], stats: null };
  }
}

export default async function VentesPage() {
  const { sales, stats } = await fetchData();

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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Ventes</h1>
            <p className="text-stone-500 mt-1">
              Factures, clients et suivi des reglements
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <Link
              href="/dashboard/clients"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-stone-300 hover:border-emerald-400 hover:bg-emerald-50 text-stone-700 text-sm font-semibold transition-all"
            >
              Clients
            </Link>
            <Link
              href="/dashboard/ventes/nouvelle"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-700/20"
            >
              <Plus size={16} />
              Nouvelle vente
            </Link>
          </div>
        </div>
      </div>

      {stats && (
        <VentesStats
          totalSales={stats.totalSales}
          totalPaid={stats.totalPaid}
          totalPending={stats.totalPending}
          monthSales={stats.monthSales}
        />
      )}

      <SalesList sales={sales} />
    </div>
  );
}