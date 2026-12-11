import { TrendingUp, TrendingDown, Wallet, Receipt } from 'lucide-react';
import { formatXOF } from '@/lib/finances-types';

export default function FinancesStats({
  totalExpenses, totalRevenues, totalSales, grossMargin,
}: {
  totalExpenses: number;
  totalRevenues: number;
  totalSales: number;
  grossMargin: number;
}) {
  const stats = [
    {
      label: 'Recettes totales',
      value: formatXOF(totalSales + totalRevenues),
      icon: TrendingUp,
      bg: 'bg-emerald-100', color: 'text-emerald-700',
    },
    {
      label: 'Depenses',
      value: formatXOF(totalExpenses),
      icon: TrendingDown,
      bg: 'bg-rose-100', color: 'text-rose-700',
    },
    {
      label: 'Marge brute',
      value: formatXOF(grossMargin),
      icon: Wallet,
      bg: grossMargin >= 0 ? 'bg-emerald-100' : 'bg-rose-100',
      color: grossMargin >= 0 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      label: 'Ventes facturees',
      value: formatXOF(totalSales),
      icon: Receipt,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <div key={i} className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>
              <Icon size={20} className={s.color} />
            </div>
            <p className="text-xs text-stone-500 font-medium">{s.label}</p>
            <p className="font-bold text-stone-900 text-sm sm:text-base">{s.value}</p>
          </div>
        );
      })}
    </div>
  );
}