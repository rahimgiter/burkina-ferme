import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ClientsList from '@/components/ventes/ClientsList';
import CreateClientButton from '@/components/ventes/CreateClientButton';

interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  _count: { sales: number };
}

async function getClients(): Promise<Client[]> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];

  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/clients', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/ventes"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour aux ventes
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Clients</h1>
            <p className="text-stone-500 mt-1">{clients.length} client(s) enregistre(s)</p>
          </div>
          <CreateClientButton />
        </div>
      </div>

      <ClientsList clients={clients} />
    </div>
  );
}