import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import IncubationStats from '@/components/incubation/IncubationStats';
import IncubatorsGrid from '@/components/incubation/IncubatorsGrid';
import CyclesList from '@/components/incubation/CyclesList';
import CreateIncubatorButton from '@/components/incubation/CreateIncubatorButton';
import CreateCycleButton from '@/components/incubation/CreateCycleButton';

interface Incubator {
  id: string;
  code: string;
  name: string;
  capacity: number;
  location: string | null;
  status: string;
  notes: string | null;
  _count: { cycles: number };
}

interface Cycle {
  id: string;
  code: string;
  species: string;
  eggCount: number;
  incubationDays: number;
  startedAt: string;
  expectedHatchDate: string;
  status: string;
  mirageDate: string | null;
  fertileEggs: number | null;
  discardedEggs: number | null;
  hatchedAt: string | null;
  hatchedCount: number | null;
  weakCount: number | null;
  deadInShell: number | null;
  incubator: { id: string; code: string; name: string };
}

interface Stats {
  incubating: number;
  completed: number;
  avgHatchRate: number;
  avgFertilityRate: number;
  totalHatched: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { incubators: [], cycles: [], stats: null, exploitations: [] };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [incRes, cycRes, statsRes, expRes] = await Promise.all([
      fetch(`${base}/incubation/incubators`, { headers, cache: 'no-store' }),
      fetch(`${base}/incubation/cycles`, { headers, cache: 'no-store' }),
      fetch(`${base}/incubation/stats`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);
    return {
      incubators: incRes.ok ? await incRes.json() : [],
      cycles: cycRes.ok ? await cycRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
      exploitations: expRes.ok ? await expRes.json() : [],
    };
  } catch {
    return { incubators: [], cycles: [], stats: null, exploitations: [] };
  }
}

export default async function IncubationPage() {
  const { incubators, cycles, stats, exploitations } = await fetchData();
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Incubation</h1>
            <p className="text-stone-500 mt-1">
              Couveuses, cycles et suivi des eclosions
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <CreateIncubatorButton exploitationId={exploitationId} />
            <CreateCycleButton incubators={incubators} exploitationId={exploitationId} />
          </div>
        </div>
      </div>

      {stats && (
        <IncubationStats
          incubating={stats.incubating}
          completed={stats.completed}
          avgHatchRate={stats.avgHatchRate}
          avgFertilityRate={stats.avgFertilityRate}
        />
      )}

      <IncubatorsGrid incubators={incubators} />

      <CyclesList cycles={cycles} />
    </div>
  );
}