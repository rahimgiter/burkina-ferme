import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft, Truck } from 'lucide-react';
import SuppliersList from '@/components/achats/SuppliersList';
import CreateSupplierButton from '@/components/achats/CreateSupplierButton';

interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  category: string | null;
  notes: string | null;
  _count: { purchaseOrders: number };
}

async function getSuppliers(): Promise<Supplier[]> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/suppliers', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getExploitationId(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return undefined;
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/exploitations', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.length > 0 ? data[0].id : undefined;
  } catch {
    return undefined;
  }
}

export default async function FournisseursPage() {
  const [suppliers, exploitationId] = await Promise.all([
    getSuppliers(),
    getExploitationId(),
  ]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/achats"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour aux achats
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Fournisseurs</h1>
            <p className="text-stone-500 mt-1">{suppliers.length} fournisseur(s)</p>
          </div>
          <CreateSupplierButton exploitationId={exploitationId} />
        </div>
      </div>

      <SuppliersList suppliers={suppliers} />
    </div>
  );
}