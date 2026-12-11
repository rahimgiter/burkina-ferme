import { Bird, AlertTriangle, Activity, TrendingUp } from 'lucide-react';

export default function ElevageStats({
  totalCurrent,
  mortality,
  survivalRate,
  activeLots,
}: {
  totalCurrent: number;
  mortality: number;
  survivalRate: number;
  activeLots: number;
}) {
  const stats = [
    {
      label: 'Effectif total',
      value: totalCurrent.toLocaleString('fr-FR'),
      icon: Bird,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
      unit: 'sujets',
    },
    {
      label: 'Lots actifs',
      value: activeLots.toString(),
      icon: Activity,
      bg: 'bg-blue-100',
      color: 'text-blue-700',
      unit: '',
    },
    {
      label: 'Mortalité cumulée',
      value: mortality.toLocaleString('fr-FR'),
      icon: AlertTriangle,
      bg: 'bg-rose-100',
      color: 'text-rose-700',
      unit: 'sujets',
    },
    {
      label: 'Taux de survie',
      value: survivalRate.toFixed(1),
      icon: TrendingUp,
      bg: 'bg-amber-100',
      color: 'text-amber-700',
      unit: '%',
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
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>
                <Icon size={20} className={s.color} />
              </div>
            </div>
            <p className="text-xs text-stone-500 font-medium">{s.label}</p>
            <p className="text-xl sm:text-2xl font-bold text-stone-900">
              {s.value}
              {s.unit && (
                <span className="text-xs font-medium text-stone-500 ml-1">{s.unit}</span>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}