'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Users, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import { getPositionLabel, getEmployeeStatusMeta } from '@/lib/personnel-types';
import CreateEmployeeModal from './CreateEmployeeModal';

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
  _count: { tasks: number };
}

export default function EmployeesList({
  employees, sites, exploitationId,
}: {
  employees: Employee[];
  sites: { id: string; name: string }[];
  exploitationId?: string;
}) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Equipe</h2>
          <p className="text-sm text-stone-500">{employees.length} employe(s)</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          disabled={!exploitationId}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-lg shadow-emerald-700/20"
        >
          <Plus size={16} />
          Ajouter un employe
        </button>
      </div>

      {employees.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun employe</h3>
          <p className="text-sm text-stone-500">Ajoutez votre premier employe pour commencer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => {
            const statusMeta = getEmployeeStatusMeta(emp.status);
            const initials = `${emp.firstName[0]}${emp.lastName[0]}`.toUpperCase();
            return (
              <Link
                key={emp.id}
                href={`/dashboard/personnel/${emp.id}`}
                className="bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-300 hover:shadow-md transition-all block group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-base shrink-0">
                    {initials}
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold ${statusMeta.color}`}>
                    {statusMeta.label}
                  </span>
                </div>
                <h3 className="text-base font-bold text-stone-900 group-hover:text-emerald-700 transition-colors">
                  {emp.firstName} {emp.lastName}
                </h3>
                <p className="text-sm text-emerald-700 font-medium mb-2">
                  {getPositionLabel(emp.position)}
                </p>
                <div className="space-y-1 text-xs text-stone-500">
                  {emp.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone size={12} />
                      {emp.phone}
                    </p>
                  )}
                  {emp.email && (
                    <p className="flex items-center gap-1.5 truncate">
                      <Mail size={12} />
                      {emp.email}
                    </p>
                  )}
                  {emp.site && (
                    <p className="flex items-center gap-1.5">
                      <MapPin size={12} />
                      {emp.site.name}
                    </p>
                  )}
                </div>
                {emp._count.tasks > 0 && (
                  <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <p className="text-xs font-medium text-stone-600">
                      {emp._count.tasks} tache(s) en cours
                    </p>
                    <ArrowRight size={14} className="text-stone-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}

      <CreateEmployeeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        sites={sites}
        exploitationId={exploitationId}
      />
    </>
  );
}