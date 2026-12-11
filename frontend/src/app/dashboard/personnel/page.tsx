import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PersonnelStats from '@/components/personnel/PersonnelStats';
import PersonnelTabs from '@/components/personnel/PersonnelTabs';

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

interface Stats {
  employees: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
  total: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { employees: [], tasks: [], stats: null, exploitations: [], sites: [] };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [empRes, tskRes, statsRes, expRes] = await Promise.all([
      fetch(`${base}/personnel/employees`, { headers, cache: 'no-store' }),
      fetch(`${base}/personnel/tasks`, { headers, cache: 'no-store' }),
      fetch(`${base}/personnel/stats`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    const expl = expRes.ok ? await expRes.json() : [];
    let sites: any[] = [];
    if (expl.length > 0) {
      const sitesRes = await fetch(`${base}/exploitations/${expl[0].id}/sites`, { headers, cache: 'no-store' });
      if (sitesRes.ok) sites = await sitesRes.json();
    }

    return {
      employees: empRes.ok ? await empRes.json() : [],
      tasks: tskRes.ok ? await tskRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
      exploitations: expl,
      sites,
    };
  } catch {
    return { employees: [], tasks: [], stats: null, exploitations: [], sites: [] };
  }
}

export default async function PersonnelPage() {
  const { employees, tasks, stats, exploitations, sites } = await fetchData();
  const exploitationId = exploitations.length > 0 ? exploitations[0].id : undefined;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Personnel & Taches</h1>
          <p className="text-stone-500 mt-1">
            Equipe, taches quotidiennes et suivi de l&apos;execution
          </p>
        </div>
      </div>

      {stats && (
        <PersonnelStats
          employees={stats.employees}
          todo={stats.todo}
          inProgress={stats.inProgress}
          overdue={stats.overdue}
        />
      )}

      <PersonnelTabs
        employees={employees}
        tasks={tasks}
        sites={sites}
        exploitationId={exploitationId}
      />
    </div>
  );
}