import { ClipboardList, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function EmployeeDetailStats({
  stats,
}: {
  stats: { total: number; todo: number; inProgress: number; done: number; blocked: number; overdue: number };
}) {
  const kpis = [
    { label: 'Taches assignees', value: stats.total, icon: ClipboardList, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'En cours', value: stats.inProgress + stats.todo, icon: Clock, bg: 'bg-amber-100', color: 'text-amber-700' },
    { label: 'Terminees', value: stats.done, icon: CheckCircle2, bg: 'bg-emerald-100', color: 'text-emerald-700' },
    { label: 'En retard', value: stats.overdue, icon: AlertTriangle, bg: stats.overdue > 0 ? 'bg-rose-100' : 'bg-emerald-100', color: stats.overdue > 0 ? 'text-rose-700' : 'text-emerald-700' },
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
            <p className="text-2xl font-bold text-stone-900">{k.value}</p>
          </div>
        );
      })}
    </div>
  );
}