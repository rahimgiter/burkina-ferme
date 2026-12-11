import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import RapportsShell from '@/components/rapports/RapportsShell';

async function getInitialData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const now = new Date();
    const to = now.toISOString().slice(0, 10);
    const from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const params = `?from=${from}&to=${to}`;

    const [overview, ventes, production, finances, elevage, stocks] = await Promise.all([
      fetch(`${base}/rapports/overview${params}`, { headers, cache: 'no-store' }),
      fetch(`${base}/rapports/ventes${params}`, { headers, cache: 'no-store' }),
      fetch(`${base}/rapports/production${params}`, { headers, cache: 'no-store' }),
      fetch(`${base}/rapports/finances${params}`, { headers, cache: 'no-store' }),
      fetch(`${base}/rapports/elevage${params}`, { headers, cache: 'no-store' }),
      fetch(`${base}/rapports/stocks${params}`, { headers, cache: 'no-store' }),
    ]);

    return {
      overview: overview.ok ? await overview.json() : null,
      ventes: ventes.ok ? await ventes.json() : null,
      production: production.ok ? await production.json() : null,
      finances: finances.ok ? await finances.json() : null,
      elevage: elevage.ok ? await elevage.json() : null,
      stocks: stocks.ok ? await stocks.json() : null,
      initialPeriod: { from, to },
    };
  } catch {
    return null;
  }
}

export default async function RapportsPage() {
  const data = await getInitialData();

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
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Rapports</h1>
          <p className="text-stone-500 mt-1">
            Analyses detaillees de votre exploitation par periode
          </p>
        </div>
      </div>

      {data && <RapportsShell initialData={data} />}
    </div>
  );
}