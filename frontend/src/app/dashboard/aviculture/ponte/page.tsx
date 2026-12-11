import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import EggCollectionForm from '@/components/aviculture/EggCollectionForm';

interface Lot {
  id: string;
  code: string;
  name: string;
  species: string;
  currentCount: number;
  isActive: boolean;
  site: { id: string; name: string } | null;
}

interface Collection {
  id: string;
  lotId: string;
  date: string;
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  forIncubation: number;
  sold: number;
}

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { lots: [], collections: [] };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [lotsRes, collectionsRes] = await Promise.all([
      fetch(`${base}/aviculture/lots`, { headers, cache: 'no-store' }),
      fetch(`${base}/aviculture/collections?limit=30`, { headers, cache: 'no-store' }),
    ]);

    return {
      lots: lotsRes.ok ? await lotsRes.json() : [],
      collections: collectionsRes.ok ? await collectionsRes.json() : [],
    };
  } catch {
    return { lots: [], collections: [] };
  }
}

export default async function PontePage() {
  const { lots, collections } = await fetchData();

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/dashboard/aviculture"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-4 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour à l&apos;aviculture
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Saisir la ponte</h1>
        <p className="text-stone-500 mt-1">
          Saisie rapide en moins de 30 secondes. Une seule saisie par jour et par lot.
        </p>
      </div>

      <EggCollectionForm lots={lots} collections={collections} />
    </div>
  );
}