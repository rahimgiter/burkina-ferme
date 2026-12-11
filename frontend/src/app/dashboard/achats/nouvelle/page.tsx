import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import NewPurchaseForm from '@/components/achats/NewPurchaseForm';

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { suppliers: [], items: [], exploitationId: undefined };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [supRes, itemsRes, expRes] = await Promise.all([
      fetch(`${base}/suppliers`, { headers, cache: 'no-store' }),
      fetch(`${base}/stocks/items`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);
    const exps = expRes.ok ? await expRes.json() : [];
    return {
      suppliers: supRes.ok ? await supRes.json() : [],
      items: itemsRes.ok ? await itemsRes.json() : [],
      exploitationId: exps.length > 0 ? exps[0].id : undefined,
    };
  } catch {
    return { suppliers: [], items: [], exploitationId: undefined };
  }
}

export default async function NewPurchasePage() {
  const { suppliers, items, exploitationId } = await fetchData();

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/dashboard/achats"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-4 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux achats
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Nouvelle commande</h1>
        <p className="text-stone-500 mt-1">
          Le numero sera genere automatiquement (CMD-{new Date().getFullYear()}-XXXX).
        </p>
      </div>

      <NewPurchaseForm
        suppliers={suppliers}
        items={items}
        exploitationId={exploitationId}
      />
    </div>
  );
}