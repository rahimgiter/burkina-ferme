import { TrendingUp, TrendingDown, Wallet, ShoppingCart } from 'lucide-react';
import { formatXOF } from '@/lib/ventes-types';

export default function ClientDetailStats({
  totalFacture,
  totalPaid,
  creances,
  countPaid,
  countPending,
  totalSales,
}: {
  totalFacture: number;
  totalPaid: number;
  creances: number;
  countPaid: number;
  countPending: number;
  totalSales: number;
}) {
  const kpis = [
    {
      label: 'Total facture',
      value: formatXOF(totalFacture),
      icon: TrendingUp,
      bg: 'bg-blue-100',
      color: 'text-blue-700',
    },
    {
      label: 'Total paye',
      value: formatXOF(totalPaid),
      icon: Wallet,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
    },
    {
      label: 'Creances',
      value: formatXOF(creances),
      icon: TrendingDown,
      bg: creances > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: creances > 0 ? 'text-rose-700' : 'text-emerald-700',
    },
    {
      label: 'Commandes',
      value: `${totalSales} (${countPaid} payees)`,
      icon: ShoppingCart,
      bg: 'bg-violet-100',
      color: 'text-violet-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpis.map((k) => {
        const Icon = k.icon;
        return (
          <div key={k.label} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center mb-2`}>
              <Icon size={20} className={k.color} />
            </div>
            <p className="text-xs text-stone-500 font-medium">{k.label}</p>
            <p className="font-bold text-stone-900 text-sm sm:text-base">{k.value}</p>
          </div>
        );
      })}
    </div>
  );
}