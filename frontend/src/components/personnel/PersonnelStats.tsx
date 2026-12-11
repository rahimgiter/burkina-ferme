import { Users, ClipboardList, Clock, AlertTriangle } from 'lucide-react';

export default function PersonnelStats({
  employees, todo, inProgress, overdue,
}: {
  employees: number;
  todo: number;
  inProgress: number;
  overdue: number;
}) {
  const stats = [
    {
      label: 'Employes actifs',
      value: employees.toString(),
      icon: Users,
      bg: 'bg-emerald-100', color: 'text-emerald-700',
    },
    {
      label: 'Taches a faire',
      value: todo.toString(),
      icon: ClipboardList,
      bg: 'bg-blue-100', color: 'text-blue-700',
    },
    {
      label: 'En cours',
      value: inProgress.toString(),
      icon: Clock,
      bg: 'bg-amber-100', color: 'text-amber-700',
    },
    {
      label: 'En retard',
      value: overdue.toString(),
      icon: AlertTriangle,
      bg: overdue > 0 ? 'bg-rose-100' : 'bg-emerald-100',
      color: overdue > 0 ? 'text-rose-700' : 'text-emerald-700',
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