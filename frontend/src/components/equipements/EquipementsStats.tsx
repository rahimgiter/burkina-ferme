import { Wrench, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function EquipementsStats({
  total, active, broken, overdueMaintenances,
}: {
  total: number;
  active: number;
  broken: number;
  overdueMaintenances: number;
}) {
  const stats = [
    {
      label: 'Total equipements',
      value: total.toString(),
      icon: Wrench,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
    {
      label: 'Operationnels',
      value: active.toString(),
      icon: CheckCircle2,
      bg: 'bg-emerald-100', color: 'text-emerald-700',
    },
    {
      label: 'En panne',
      value: broken.toString(),
      icon: AlertTriangle,
      bg: broken > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: broken > 0 ? 'text-rose-700' : 'text-emerald-700',
    },
    {
      label: 'Maintenances en retard',
      value: overdueMaintenances.toString(),
      icon: Clock,
      bg: overdueMaintenances > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: overdueMaintenances > 0 ? 'text-rose-700' : 'text-emerald-700',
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