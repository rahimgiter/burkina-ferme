import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft, Syringe, Pill, Eye, UserCheck, SprayCan, AlertTriangle } from 'lucide-react';
import SanteStats from '@/components/sante/SanteStats';
import HealthEventsList from '@/components/sante/HealthEventsList';
import CreateHealthEventButton from '@/components/sante/CreateHealthEventButton';

interface HealthEvent {
  id: string;
  type: string;
  date: string;
  productName: string | null;
  dose: string | null;
  route: string | null;
  responsibleName: string | null;
  withdrawalDays: number | null;
  nextDueDate: string | null;
  observations: string | null;
  lot: { id: string; name: string; code: string; species: string };
}

interface Stats {
  recentEvents: number;
  upcoming: number;
  underWithdrawal: number;
  totalActiveLots: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { events: [], stats: null, lots: [], exploitations: [] };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [eventsRes, statsRes, lotsRes, expRes] = await Promise.all([
      fetch(`${base}/sante/events`, { headers, cache: 'no-store' }),
      fetch(`${base}/sante/stats`, { headers, cache: 'no-store' }),
      fetch(`${base}/lots`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    return {
      events: eventsRes.ok ? await eventsRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
      lots: lotsRes.ok ? await lotsRes.json() : [],
      exploitations: expRes.ok ? await expRes.json() : [],
    };
  } catch {
    return { events: [], stats: null, lots: [], exploitations: [] };
  }
}

export default async function SantePage() {
  const { events, stats, lots, exploitations } = await fetchData();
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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Sante animale</h1>
            <p className="text-stone-500 mt-1">
              Vaccinations, traitements, visites et delais d&apos;attente
            </p>
          </div>
          <CreateHealthEventButton
            lots={lots}
            exploitationId={exploitationId}
          />
        </div>
      </div>

      {stats && (
        <SanteStats
          recentEvents={stats.recentEvents}
          upcoming={stats.upcoming}
          underWithdrawal={stats.underWithdrawal}
          totalActiveLots={stats.totalActiveLots}
        />
      )}

      <HealthEventsList events={events} />
    </div>
  );
}