import { Calendar, Wrench, AlertTriangle } from 'lucide-react';
import { getMaintenanceTypeLabel, formatDate, daysUntil } from '@/lib/equipements-types';

interface Maintenance {
  id: string;
  type: string;
  date: string;
  description: string;
  nextDueDate: string | null;
  equipment: { id: string; code: string; name: string };
}

export default function UpcomingMaintenances({ maintenances }: { maintenances: Maintenance[] }) {
  if (maintenances.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-amber-600" />
          <h2 className="text-lg font-bold text-stone-900">Maintenances a venir</h2>
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
            {maintenances.length}
          </span>
        </div>
        <p className="text-xs text-stone-500">60 prochains jours</p>
      </div>
      <div className="divide-y divide-stone-100">
        {maintenances.map((m) => {
          const days = m.nextDueDate ? daysUntil(m.nextDueDate) : null;
          const isUrgent = days !== null && days <= 7;
          return (
            <div key={m.id} className="p-4 flex items-center gap-4 hover:bg-stone-50 transition-colors">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isUrgent ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {isUrgent ? <AlertTriangle size={18} /> : <Wrench size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-stone-900">{m.equipment.name}</p>
                <p className="text-xs text-stone-500">{m.description}</p>
                <p className="text-[10px] text-stone-400 mt-0.5">
                  {getMaintenanceTypeLabel(m.type)} · {m.equipment.code}
                </p>
              </div>
              <div className={`text-right shrink-0 px-2 py-1 rounded-lg ${
                isUrgent ? 'bg-rose-50' : 'bg-amber-50'
              }`}>
                <p className={`text-xs font-bold ${isUrgent ? 'text-rose-700' : 'text-amber-700'}`}>
                  {m.nextDueDate && formatDate(m.nextDueDate)}
                </p>
                {days !== null && (
                  <p className={`text-[10px] ${isUrgent ? 'text-rose-600' : 'text-amber-600'}`}>
                    {days > 0 ? `dans ${days}j` : days === 0 ? "aujourd'hui" : `il y a ${Math.abs(days)}j`}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}