import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import NewSaleForm from '@/components/ventes/NewSaleForm';

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { clients: [], items: [], exploitation: null };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [clientsRes, itemsRes, expRes] = await Promise.all([
      fetch(`${base}/clients`, { headers, cache: 'no-store' }),
      fetch(`${base}/stocks/items`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    const exps = expRes.ok ? await expRes.json() : [];
    return {
      clients: clientsRes.ok ? await clientsRes.json() : [],
      items: itemsRes.ok ? await itemsRes.json() : [],
      exploitation: exps.length > 0 ? { id: exps[0].id } : null,
    };
  } catch {
    return { clients: [], items: [], exploitation: null };
  }
}

export default async function NewSalePage() {
  const { clients, items, exploitation } = await fetchData();

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/dashboard/ventes"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-4 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux ventes
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Nouvelle vente</h1>
        <p className="text-stone-500 mt-1">
          Le numero de facture sera genere automatiquement.
        </p>
      </div>

      <NewSaleForm
        clients={clients}
        items={items}
        exploitation={exploitation}
      />
    </div>
  );
}