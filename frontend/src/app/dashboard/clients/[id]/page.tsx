import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ClientDetailHeader from '@/components/clients/ClientDetailHeader';
import ClientDetailStats from '@/components/clients/ClientDetailStats';
import ClientSalesHistory from '@/components/clients/ClientSalesHistory';

async function getClient(id: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/clients/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClient(id);
  if (!client) redirect('/dashboard/clients');

  const sales = client.sales || [];
  const totalFacture = sales.reduce((s: number, x: any) => s + x.total, 0);
  const totalPaid = sales.reduce((s: number, x: any) => s + x.paidAmount, 0);
  const creances = totalFacture - totalPaid;
  const countPaid = sales.filter((s: any) => s.status === 'paid').length;
  const countPending = sales.filter((s: any) => s.status === 'pending' || s.status === 'partial').length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/dashboard/clients"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux clients
      </Link>

      <ClientDetailHeader client={client} />
      <ClientDetailStats
        totalFacture={totalFacture}
        totalPaid={totalPaid}
        creances={creances}
        countPaid={countPaid}
        countPending={countPending}
        totalSales={sales.length}
      />
      <ClientSalesHistory clientId={client.id} sales={sales} />
    </div>
  );
}