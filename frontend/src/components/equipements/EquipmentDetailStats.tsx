import { Wrench, Wallet, Calendar, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatXOF, formatDate, daysUntil } from '@/lib/equipements-types';

export default function EquipmentDetailStats({
  totalMaintenances,
  totalCost,
  nextMaintenance,
  status,
}: {
  totalMaintenances: number;
  totalCost: number;
  nextMaintenance: { nextDueDate: string | null } | null;
  status: string;
}) {
  const days = nextMaintenance?.nextDueDate ? daysUntil(nextMaintenance.nextDueDate) : null;
  const isUrgent = days !== null && days <= 7;

  const kpis = [
    { label: 'Maintenances', value: totalMaintenances.toString(), icon: Wrench, bg: 'bg-blue-100', color: 'text-blue-700' },
    { label: 'Cout total', value: formatXOF(totalCost), icon: Wallet, bg: 'bg-violet-100', color: 'text-violet-700' },
    {
      label: 'Prochaine',
      value: nextMaintenance?.nextDueDate ? formatDate(nextMaintenance.nextDueDate) : 'Aucune',
      icon: isUrgent ? AlertTriangle : Calendar,
      bg: isUrgent ? 'bg-rose-100' : 'bg-amber-100',
      color: isUrgent ? 'text-rose-700' : 'text-amber-700',
      sub: days !== null ? (days > 0 ? `dans ${days}j` : days === 0 ? "aujourd'hui" : `en retard`) : null,
    },
    {
      label: 'Etat',
      value: status === 'active' ? 'Operationnel' : status === 'maintenance' ? 'En maintenance' : status === 'broken' ? 'En panne' : 'Retire',
      icon: CheckCircle2,
      bg: status === 'active' ? 'bg-emerald-100' : status === 'broken' ? 'bg-rose-100' : 'bg-amber-100',
      color: status === 'active' ? 'text-emerald-700' : status === 'broken' ? 'text-rose-700' : 'text-amber-700',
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
            <p className="font-bold text-stone-900 text-sm">{k.value}</p>
            {'sub' in k && k.sub && <p className="text-[10px] text-stone-400 mt-0.5">{k.sub}</p>}
          </div>
        );
      })}
    </div>
  );
}