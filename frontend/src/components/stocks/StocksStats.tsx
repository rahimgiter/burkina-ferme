import { Package, AlertTriangle, Wallet, Activity } from 'lucide-react';
import { formatXOF } from '@/lib/stock-types';

export default function StocksStats({
  totalItems,
  lowStockItems,
  totalValue,
  recentMovements,
}: {
  totalItems: number;
  lowStockItems: number;
  totalValue: number;
  recentMovements: number;
}) {
  const stats = [
    {
      label: 'Articles',
      value: totalItems.toString(),
      icon: Package,
      bg: 'bg-blue-100',
      color: 'text-blue-700',
    },
    {
      label: 'Articles en alerte',
      value: lowStockItems.toString(),
      icon: AlertTriangle,
      bg: lowStockItems > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: lowStockItems > 0 ? 'text-rose-700' : 'text-emerald-700',
    },
    {
      label: 'Valeur du stock',
      value: formatXOF(totalValue),
      icon: Wallet,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
      small: true,
    },
    {
      label: 'Mouvements (30j)',
      value: recentMovements.toString(),
      icon: Activity,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>
              <Icon size={20} className={s.color} />
            </div>
            <p className="text-xs text-stone-500 font-medium">{s.label}</p>
            <p className={`font-bold text-stone-900 ${s.small ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'}`}>
              {s.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}