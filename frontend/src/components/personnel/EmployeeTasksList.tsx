'use client';

import { ClipboardList, Calendar, RotateCw } from 'lucide-react';
import { getPriorityMeta, getTaskStatusMeta, getRecurrenceLabel, formatDate, isOverdue } from '@/lib/personnel-types';

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  completedAt: string | null;
  recurrence: string;
}

export default function EmployeeTasksList({ tasks }: { tasks: Task[] }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100">
        <h2 className="text-base font-bold text-stone-900">Taches assignees</h2>
        <p className="text-xs text-stone-500 mt-0.5">{tasks.length} tache(s)</p>
      </div>

      {tasks.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClipboardList size={28} className="text-stone-400" />
          </div>
          <p className="text-sm text-stone-500">Aucune tache assignee a cet employe.</p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {tasks.map((task) => {
            const priorityMeta = getPriorityMeta(task.priority);
            const statusMeta = getTaskStatusMeta(task.status);
            const overdue = isOverdue(task.dueDate, task.status);
            const isDone = task.status === 'done';

            return (
              <div
                key={task.id}
                className={`p-4 ${isDone ? 'opacity-60' : overdue ? 'bg-rose-50/30' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold ${isDone ? 'text-stone-500 line-through' : 'text-stone-900'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-stone-500 mt-0.5">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${priorityMeta.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                        {priorityMeta.label}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${statusMeta.color}`}>
                        {statusMeta.label}
                      </span>
                      {task.recurrence !== 'none' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700">
                          <RotateCw size={10} />
                          {getRecurrenceLabel(task.recurrence)}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className={`inline-flex items-center gap-1 text-[10px] ${overdue ? 'text-rose-600 font-semibold' : 'text-stone-500'}`}>
                          <Calendar size={10} />
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}