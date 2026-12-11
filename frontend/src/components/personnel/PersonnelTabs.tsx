'use client';

import { useState } from 'react';
import { Users, ClipboardList } from 'lucide-react';
import EmployeesList from './EmployeesList';
import TasksList from './TasksList';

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

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  completedAt: string | null;
  recurrence: string;
  notes: string | null;
  assignee: { id: string; firstName: string; lastName: string; position: string } | null;
  site: { id: string; name: string } | null;
}

export default function PersonnelTabs({
  employees, tasks, sites, exploitationId,
}: {
  employees: Employee[];
  tasks: Task[];
  sites: { id: string; name: string }[];
  exploitationId?: string;
}) {
  const [tab, setTab] = useState<'employees' | 'tasks'>('tasks');

  return (
    <div>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="border-b border-stone-100">
          <div className="flex">
            <button
              onClick={() => setTab('tasks')}
              className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                tab === 'tasks'
                  ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <ClipboardList size={16} />
              Taches ({tasks.length})
            </button>
            <button
              onClick={() => setTab('employees')}
              className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                tab === 'employees'
                  ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <Users size={16} />
              Equipe ({employees.length})
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {tab === 'tasks' && (
          <TasksList tasks={tasks} employees={employees} sites={sites} exploitationId={exploitationId} />
        )}
        {tab === 'employees' && (
          <EmployeesList employees={employees} sites={sites} exploitationId={exploitationId} />
        )}
      </div>
    </div>
  );
}