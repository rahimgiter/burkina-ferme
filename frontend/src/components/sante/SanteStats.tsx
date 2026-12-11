import { Syringe, Calendar, AlertTriangle, Activity } from 'lucide-react';

export default function SanteStats({
  recentEvents, upcoming, underWithdrawal, totalActiveLots,
}: {
  recentEvents: number;
  upcoming: number;
  underWithdrawal: number;
  totalActiveLots: number;
}) {
  const stats = [
    {
      label: 'Evenements (30j)',
      value: recentEvents.toString(),
      icon: Syringe,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
    {
      label: 'Rappels a venir',
      value: upcoming.toString(),
      icon: Calendar,
      bg: 'bg-amber-100', color: 'text-amber-700',
    },
    {
      label: 'Lots en delai d\'attente',
      value: underWithdrawal.toString(),
      icon: AlertTriangle,
      bg: underWithdrawal > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: underWithdrawal > 0 ? 'text-rose-700' : 'text-emerald-700',
    },
    {
      label: 'Lots actifs',
      value: totalActiveLots.toString(),
      icon: Activity,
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
            <p className="text-xl sm:text-2xl font-bold text-stone-900">{s.value}</p>
          </div>
        );
      })}
    </div>
  );
}