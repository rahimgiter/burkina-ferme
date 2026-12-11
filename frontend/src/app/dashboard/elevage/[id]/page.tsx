import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LotDetailHeader from '@/components/lots/LotDetailHeader';
import LotDetailStats from '@/components/lots/LotDetailStats';
import LotMovementsHistory from '@/components/lots/LotMovementsHistory';
import LotEggsHistory from '@/components/lots/LotEggsHistory';
import LotHealthHistory from '@/components/lots/LotHealthHistory';

async function getLot(id: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/lots/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getLotEggs(lotId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/aviculture/collections?lotId=${lotId}&limit=30`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getLotHealth(lotId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { events: [], withdrawal: null };

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/sante/lots/${lotId}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return { events: [], withdrawal: null };
    return res.json();
  } catch {
    return { events: [], withdrawal: null };
  }
}

export default async function LotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lot = await getLot(id);
  if (!lot) redirect('/dashboard/elevage');

  const [eggs, health] = await Promise.all([getLotEggs(id), getLotHealth(id)]);

  const movements = lot.movements || [];
  const lost = lot.initialCount - lot.currentCount;
  const mortalityRate = lot.initialCount > 0 ? (lost / lot.initialCount) * 100 : 0;
  const isPondeuse = lot.species === 'poule_pondeuse';

  // Calculs ponte
  const eggs30j = eggs.reduce((s: number, e: any) => s + e.totalCollected, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/dashboard/elevage"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour a l&apos;elevage
      </Link>

      <LotDetailHeader lot={lot} />
      <LotDetailStats
        currentCount={lot.currentCount}
        initialCount={lot.initialCount}
        lost={lost}
        mortalityRate={mortalityRate}
        isPondeuse={isPondeuse}
        eggs30j={eggs30j}
        eggCount={eggs.length}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <LotMovementsHistory movements={movements} />
        {isPondeuse && <LotEggsHistory eggs={eggs} />}
        {!isPondeuse && <LotHealthHistory events={health.events || []} withdrawal={health.withdrawal} />}
      </div>

      {isPondeuse && (
        <LotHealthHistory events={health.events || []} withdrawal={health.withdrawal} />
      )}
    </div>
  );
}