import { Egg, CheckCircle2, TrendingUp, Activity } from 'lucide-react';

export default function IncubationStats({
  incubating, completed, avgHatchRate, avgFertilityRate,
}: {
  incubating: number;
  completed: number;
  avgHatchRate: number;
  avgFertilityRate: number;
}) {
  const stats = [
    {
      label: 'Cycles en cours',
      value: incubating.toString(),
      icon: Egg,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
    {
      label: 'Cycles termines',
      value: completed.toString(),
      icon: CheckCircle2,
      bg: 'bg-emerald-100', color: 'text-emerald-700',
    },
    {
      label: 'Taux eclosion moyen',
      value: `${avgHatchRate}%`,
      icon: TrendingUp,
      bg: avgHatchRate >= 70 ? 'bg-emerald-100' : 'bg-amber-100',
      color: avgHatchRate >= 70 ? 'text-emerald-700' : 'text-amber-700',
    },
    {
      label: 'Taux fertilite moyen',
      value: `${avgFertilityRate}%`,
      icon: Activity,
      bg: 'bg-violet-100', color: 'text-violet-700',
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
            <p className="text-xl sm:text-2xl font-bold text-stone-900">{s.value}</p>
          </div>
        );
      })}
    </div>
  );
}