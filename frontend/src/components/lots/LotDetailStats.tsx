import { Bird, AlertTriangle, Egg, TrendingUp } from 'lucide-react';

export default function LotDetailStats({
  currentCount,
  initialCount,
  lost,
  mortalityRate,
  isPondeuse,
  eggs30j,
  eggCount,
}: {
  currentCount: number;
  initialCount: number;
  lost: number;
  mortalityRate: number;
  isPondeuse: boolean;
  eggs30j: number;
  eggCount: number;
}) {
  const kpis = [
    {
      label: 'Effectif actuel',
      value: currentCount.toLocaleString('fr-FR'),
      sub: `/ ${initialCount.toLocaleString('fr-FR')} initial`,
      icon: Bird,
      bg: 'bg-emerald-100',
      color: 'text-emerald-700',
    },
    {
      label: 'Mortalite',
      value: `${lost} (${mortalityRate.toFixed(1)}%)`,
      sub: mortalityRate < 5 ? 'Bon' : mortalityRate < 15 ? 'Moyen' : 'Eleve',
      icon: AlertTriangle,
      bg: mortalityRate < 5 ? 'bg-emerald-100' : mortalityRate < 15 ? 'bg-amber-100' : 'bg-rose-100',
      color: mortalityRate < 5 ? 'text-emerald-700' : mortalityRate < 15 ? 'text-amber-700' : 'text-rose-700',
    },
  ];

  if (isPondeuse) {
    kpis.push(
      {
        label: 'Oeufs (30j)',
        value: eggs30j.toLocaleString('fr-FR'),
        sub: `${eggCount} collecte(s)`,
        icon: Egg,
        bg: 'bg-amber-100',
        color: 'text-amber-700',
      },
      {
        label: 'Taux ponte moyen',
        value: eggCount > 0 && currentCount > 0
          ? `${Math.round((eggs30j / (eggCount * currentCount)) * 1000) / 10}%`
          : '—',
        sub: '30 derniers jours',
        icon: TrendingUp,
        bg: 'bg-emerald-100',
        color: 'text-emerald-700',
      },
    );
  }

  return (
    <div className={`grid grid-cols-2 ${isPondeuse ? 'lg:grid-cols-4' : 'lg:grid-cols-2'} gap-3`}>
      {kpis.map((k) => {
        const Icon = k.icon;
        return (
          <div key={k.label} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center mb-2`}>
              <Icon size={20} className={k.color} />
            </div>
            <p className="text-xs text-stone-500 font-medium">{k.label}</p>
            <p className="text-xl font-bold text-stone-900">{k.value}</p>
            <p className="text-[10px] text-stone-400 mt-0.5">{k.sub}</p>
          </div>
        );
      })}
    </div>
  );
}