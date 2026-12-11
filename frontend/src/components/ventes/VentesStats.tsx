import { Wallet, TrendingUp, AlertCircle, Calendar } from 'lucide-react';
import { formatXOF } from '@/lib/ventes-types';

export default function VentesStats({
  totalSales,
  totalPaid,
  totalPending,
  monthSales,
}: {
  totalSales: number;
  totalPaid: number;
  totalPending: number;
  monthSales: number;
}) {
  const stats = [
    {
      label: 'Total facture',
      value: formatXOF(totalSales),
      icon: Wallet,
      bg: 'bg-blue-100',
      color: 'text-blue-700',
      small: true,
    },
    {
      label: 'Encaissements',
      value: formatXOF(totalPaid),
      icon: TrendingUp,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
      small: true,
    },
    {
      label: 'Impayes',
      value: formatXOF(totalPending),
      icon: AlertCircle,
      bg: totalPending > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: totalPending > 0 ? 'text-rose-700' : 'text-emerald-700',
      small: true,
    },
    {
      label: 'CA du mois',
      value: formatXOF(monthSales),
      icon: Calendar,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
      small: true,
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