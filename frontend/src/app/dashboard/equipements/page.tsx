import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import EquipementsStats from '@/components/equipements/EquipementsStats';
import EquipmentsGrid from '@/components/equipements/EquipmentsGrid';
import UpcomingMaintenances from '@/components/equipements/UpcomingMaintenances';
import CreateEquipmentButton from '@/components/equipements/CreateEquipmentButton';

interface Equipment {
  id: string;
  code: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  location: string | null;
  status: string;
  acquisitionDate: string | null;
  acquisitionCost: number | null;
  site: { id: string; name: string; type: string } | null;
  maintenances: { id: string; nextDueDate: string | null }[];
  _count: { maintenances: number };
}

interface Maintenance {
  id: string;
  type: string;
  date: string;
  description: string;
  nextDueDate: string | null;
  equipment: { id: string; code: string; name: string };
}

interface Stats {
  total: number;
  active: number;
  broken: number;
  overdueMaintenances: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { equipments: [], upcoming: [], stats: null, exploitations: [], sites: [] };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [eqRes, upRes, statsRes, expRes] = await Promise.all([
      fetch(`${base}/equipements`, { headers, cache: 'no-store' }),
      fetch(`${base}/equipements/upcoming?days=60`, { headers, cache: 'no-store' }),
      fetch(`${base}/equipements/stats`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    const expl = expRes.ok ? await expRes.json() : [];
    let sites: any[] = [];
    if (expl.length > 0) {
      const sitesRes = await fetch(`${base}/exploitations/${expl[0].id}/sites`, { headers, cache: 'no-store' });
      if (sitesRes.ok) sites = await sitesRes.json();
    }

    return {
      equipments: eqRes.ok ? await eqRes.json() : [],
      upcoming: upRes.ok ? await upRes.json() : [],
      stats: statsRes.ok ? await statsRes.json() : null,
      exploitations: expl,
      sites,
    };
  } catch {
    return { equipments: [], upcoming: [], stats: null, exploitations: [], sites: [] };
  }
}

export default async function EquipementsPage() {
  const { equipments, upcoming, stats, exploitations, sites } = await fetchData();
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
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Equipements</h1>
            <p className="text-stone-500 mt-1">
              Inventaire, maintenances et suivi des pannes
            </p>
          </div>
          <CreateEquipmentButton sites={sites} exploitationId={exploitationId} />
        </div>
      </div>

      {stats && (
        <EquipementsStats
          total={stats.total}
          active={stats.active}
          broken={stats.broken}
          overdueMaintenances={stats.overdueMaintenances}
        />
      )}

      <UpcomingMaintenances maintenances={upcoming} />

      <EquipmentsGrid equipments={equipments} />
    </div>
  );
}