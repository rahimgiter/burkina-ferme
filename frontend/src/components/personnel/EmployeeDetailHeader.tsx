'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Mail, MapPin, Phone, User, Loader2, Power } from 'lucide-react';
import { getPositionLabel, getEmployeeStatusMeta, formatDate } from '@/lib/personnel-types';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  position: string;
  status: string;
  hireDate: string | null;
  notes: string | null;
  site: { id: string; name: string; type: string } | null;
}

export default function EmployeeDetailHeader({ employee }: { employee: Employee }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const initials = `${employee.firstName[0] || ''}${employee.lastName[0] || ''}`.toUpperCase();
  const statusMeta = getEmployeeStatusMeta(employee.status);
  const isActive = employee.status === 'active';

  const toggleStatus = async () => {
    if (!confirm(isActive ? 'Desactiver cet employe ?' : 'Reactiver cet employe ?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/proxy/personnel/employees/${employee.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: isActive ? 'inactive' : 'active' }),
      });
      if (res.ok) router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-2xl font-bold shrink-0">
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold">
              {employee.firstName} {employee.lastName}
            </h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold bg-white/90 ${statusMeta.color}`}>
              {statusMeta.label}
            </span>
          </div>

          <p className="text-emerald-100 font-medium mt-1">{getPositionLabel(employee.position)}</p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-emerald-100/80">
            {employee.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={14} />
                {employee.phone}
              </span>
            )}
            {employee.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} />
                {employee.email}
              </span>
            )}
            {employee.site && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} />
                {employee.site.name}
              </span>
            )}
          </div>

          {employee.hireDate && (
            <p className="text-xs text-emerald-200/60 mt-3">
              Embauche le {formatDate(employee.hireDate)}
            </p>
          )}

          {employee.notes && (
            <p className="text-sm text-emerald-100/70 mt-2 max-w-2xl italic">
              &ldquo;{employee.notes}&rdquo;
            </p>
          )}
        </div>

        <button
          onClick={toggleStatus}
          disabled={loading}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold transition-colors self-start sm:self-auto shrink-0 disabled:opacity-50 ${
            isActive
              ? 'bg-white/10 border border-white/20 text-white hover:bg-rose-600'
              : 'bg-white text-emerald-900 hover:bg-emerald-50'
          }`}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Power size={16} />}
          {isActive ? 'Desactiver' : 'Reactiver'}
        </button>
      </div>
    </div>
  );
}