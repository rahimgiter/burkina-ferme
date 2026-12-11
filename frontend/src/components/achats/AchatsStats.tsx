import { Wallet, TrendingDown, Truck, Package } from 'lucide-react';
import { formatXOF } from '@/lib/achats-types';

export default function AchatsStats({
  totalPurchases, monthPurchases, countSent, countPartial, countReceived,
}: {
  totalPurchases: number;
  monthPurchases: number;
  countSent: number;
  countPartial: number;
  countReceived: number;
}) {
  const stats = [
    {
      label: 'Total achats',
      value: formatXOF(totalPurchases),
      icon: Wallet,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
    {
      label: 'Achats du mois',
      value: formatXOF(monthPurchases),
      icon: TrendingDown,
      bg: 'bg-violet-100', color: 'text-violet-700',
    },
    {
      label: 'En attente',
      value: (countSent + countPartial).toString(),
      icon: Truck,
      bg: (countSent + countPartial) > 0 ? 'bg-amber-100' : 'bg-emerald-100',
      color: (countSent + countPartial) > 0 ? 'text-amber-700' : 'text-emerald-700',
    },
    {
      label: 'Commandes recues',
      value: countReceived.toString(),
      icon: Package,
      bg: 'bg-emerald-100', color: 'text-emerald-700',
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