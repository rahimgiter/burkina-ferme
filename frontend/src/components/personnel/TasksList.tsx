'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus, Check, Clock, AlertTriangle, RotateCw, Calendar, User as UserIcon, Loader2,
} from 'lucide-react';
import {
  getPriorityMeta, getTaskStatusMeta, getRecurrenceLabel, formatDate, isOverdue,
} from '@/lib/personnel-types';
import CreateTaskModal from './CreateTaskModal';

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

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
}

export default function TasksList({
  tasks, employees, sites, exploitationId,
}: {
  tasks: Task[];
  employees: Employee[];
  sites: { id: string; name: string }[];
  exploitationId?: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>('active');
  const [createOpen, setCreateOpen] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return t.status !== 'done';
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    setUpdating(taskId);
    try {
      const res = await fetch(`/api/proxy/personnel/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setUpdating(null);
    }
  };

  const counts = {
    active: tasks.filter((t) => t.status !== 'done').length,
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
    blocked: tasks.filter((t) => t.status === 'blocked').length,
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {[
            { value: 'active', label: 'Actives' },
            { value: 'todo', label: 'A faire' },
            { value: 'in_progress', label: 'En cours' },
            { value: 'done', label: 'Terminees' },
            { value: 'all', label: 'Toutes' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filter === f.value
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:border-emerald-300'
              }`}
            >
              {f.label} ({counts[f.value as keyof typeof counts]})
            </button>
          ))}
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          disabled={!exploitationId}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 self-start"
        >
          <Plus size={16} />
          Nouvelle tache
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucune tache</h3>
          <p className="text-sm text-stone-500">
            {filter === 'active' ? 'Toutes les taches sont terminees.' : 'Creez votre premiere tache.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const priorityMeta = getPriorityMeta(task.priority);
            const statusMeta = getTaskStatusMeta(task.status);
            const overdue = isOverdue(task.dueDate, task.status);
            const isDone = task.status === 'done';

            return (
              <div
                key={task.id}
                className={`bg-white rounded-xl border p-4 transition-all ${
                  isDone
                    ? 'border-stone-200 opacity-70'
                    : overdue
                    ? 'border-rose-200 bg-rose-50/30'
                    : 'border-stone-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleStatusChange(task.id, isDone ? 'todo' : 'done')}
                    disabled={updating === task.id}
                    className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-stone-300 hover:border-emerald-500'
                    }`}
                  >
                    {updating === task.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : isDone ? (
                      <Check size={14} />
                    ) : null}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`text-sm font-bold ${
                            isDone ? 'text-stone-500 line-through' : 'text-stone-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-xs text-stone-500 mt-0.5">{task.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${priorityMeta.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                          {priorityMeta.label}
                        </span>
                        {task.recurrence !== 'none' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700">
                            <RotateCw size={10} />
                            {getRecurrenceLabel(task.recurrence)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-stone-500 flex-wrap mt-2">
                      {task.assignee && (
                        <span className="inline-flex items-center gap-1">
                          <UserIcon size={12} />
                          {task.assignee.firstName} {task.assignee.lastName}
                        </span>
                      )}
                      {task.dueDate && (
                        <span
                          className={`inline-flex items-center gap-1 ${
                            overdue ? 'text-rose-600 font-semibold' : ''
                          }`}
                        >
                          <Calendar size={12} />
                          {formatDate(task.dueDate)}
                          {overdue && ' (en retard)'}
                        </span>
                      )}
                      {task.site && (
                        <span className="text-stone-400">· {task.site.name}</span>
                      )}
                    </div>

                    {!isDone && (
                      <div className="mt-2 flex items-center gap-1">
                        {task.status === 'todo' && (
                          <button
                            onClick={() => handleStatusChange(task.id, 'in_progress')}
                            className="text-xs font-medium text-blue-600 hover:underline"
                          >
                            Demarrer
                          </button>
                        )}
                        {task.status === 'in_progress' && (
                          <button
                            onClick={() => handleStatusChange(task.id, 'blocked')}
                            className="text-xs font-medium text-rose-600 hover:underline"
                          >
                            Bloquer
                          </button>
                        )}
                        {task.status === 'blocked' && (
                          <button
                            onClick={() => handleStatusChange(task.id, 'in_progress')}
                            className="text-xs font-medium text-blue-600 hover:underline"
                          >
                            Debloquer
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        employees={employees}
        sites={sites}
        exploitationId={exploitationId}
      />
    </>
  );
}