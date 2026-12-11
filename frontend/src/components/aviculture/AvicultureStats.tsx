import { Egg, TrendingUp, Package, ShoppingCart } from 'lucide-react';

export default function AvicultureStats({
  totalEggs,
  avgPerDay,
  layingRate,
  commercializable,
}: {
  totalEggs: number;
  avgPerDay: number;
  layingRate: number;
  commercializable: number;
}) {
  const stats = [
    {
      label: 'Œufs collectés (7j)',
      value: totalEggs.toLocaleString('fr-FR'),
      unit: 'œufs',
      icon: Egg,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
    },
    {
      label: 'Moyenne / jour',
      value: avgPerDay.toLocaleString('fr-FR'),
      unit: 'œufs',
      icon: TrendingUp,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
    },
    {
      label: 'Taux de ponte',
      value: layingRate.toString(),
      unit: '%',
      icon: Package,
      bg: 'bg-blue-100',
      color: 'text-blue-700',
    },
    {
      label: 'Commercialisables',
      value: commercializable.toLocaleString('fr-FR'),
      unit: 'œufs',
      icon: ShoppingCart,
      bg: 'bg-violet-100',
      color: 'text-violet-700',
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
            <p className="text-xl sm:text-2xl font-bold text-stone-900">
              {s.value}
              {s.unit && <span className="text-xs font-medium text-stone-500 ml-1">{s.unit}</span>}
            </p>
          </div>
        );
      })}
    </div>
  );
}