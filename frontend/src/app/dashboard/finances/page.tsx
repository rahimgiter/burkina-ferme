import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import FinancesStats from '@/components/finances/FinancesStats';
import FinancesTabs from '@/components/finances/FinancesTabs';
import CreateExpenseButton from '@/components/finances/CreateExpenseButton';
import CreateRevenueButton from '@/components/finances/CreateRevenueButton';
import ClosurePanel from '@/components/finances/ClosurePanel';

interface Expense {
  id: string; date: string; category: string; amount: number; description: string; reference: string | null;
}
interface Revenue {
  id: string; date: string; category: string; amount: number; description: string; reference: string | null;
}
interface Stats {
  totalExpenses: number;
  totalRevenues: number;
  totalSales: number;
  totalPaidSales: number;
  grossMargin: number;
  netResult: number;
  expensesByCategory: { category: string; amount: number }[];
  revenuesByCategory: { category: string; amount: number }[];
}
interface Closure {
  id: string; year: number; month: number; closedAt: string; notes: string | null;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { expenses: [], revenues: [], stats: null, closures: [], exploitation: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [expRes, revRes, statsRes, closRes, expLRes] = await Promise.all([
      fetch(`${base}/finances/expenses`, { headers, cache: 'no-store' }),
      fetch(`${base}/finances/revenues`, { headers, cache: 'no-store' }),
      fetch(`${base}/finances/stats`, { headers, cache: 'no-store' }),
      fetch(`${base}/finances/closures`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    const exploitations = expLRes.ok ? await expLRes.json() : [];
    return {
      expenses: expRes.ok ? await expRes.json() : [],
      revenues: revRes.ok ? await revRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
      closures: closRes.ok ? await closRes.json() : [],
      exploitation: exploitations.length > 0 ? { id: exploitations[0].id } : null,
    };
  } catch {
    return { expenses: [], revenues: [], stats: null, closures: [], exploitation: null };
  }
}

export default async function FinancesPage() {
  const { expenses, revenues, stats, closures, exploitation } = await fetchData();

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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Finances</h1>
            <p className="text-stone-500 mt-1">
              Depenses, recettes, marges et cloture de periode
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <CreateExpenseButton exploitationId={exploitation?.id} />
            <CreateRevenueButton exploitationId={exploitation?.id} />
          </div>
        </div>
      </div>

      {stats && (
        <FinancesStats
          totalExpenses={stats.totalExpenses}
          totalRevenues={stats.totalRevenues}
          totalSales={stats.totalSales}
          grossMargin={stats.grossMargin}
        />
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <FinancesTabs expenses={expenses} revenues={revenues} />
        </div>
        <div className="space-y-4">
          <ClosurePanel
            exploitationId={exploitation?.id}
            closures={closures}
          />
        </div>
      </div>
    </div>
  );
}