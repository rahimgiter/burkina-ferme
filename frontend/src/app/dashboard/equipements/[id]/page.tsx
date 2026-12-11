import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import EquipmentDetailHeader from '@/components/equipements/EquipmentDetailHeader';
import EquipmentDetailStats from '@/components/equipements/EquipmentDetailStats';
import EquipmentMaintenanceHistory from '@/components/equipements/EquipmentMaintenanceHistory';

async function getEquipment(id: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/equipements/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipment(id);
  if (!equipment) redirect('/dashboard/equipements');

  const maintenances = equipment.maintenances || [];
  const totalCost = maintenances.reduce((s: number, m: any) => s + (m.cost || 0), 0);
  const now = new Date();
  const nextMaint = maintenances
    .filter((m: any) => m.nextDueDate && new Date(m.nextDueDate) > now)
    .sort((a: any, b: any) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime())[0];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/dashboard/equipements"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux equipements
      </Link>

      <EquipmentDetailHeader equipment={equipment} />
      <EquipmentDetailStats
        totalMaintenances={maintenances.length}
        totalCost={totalCost}
        nextMaintenance={nextMaint || null}
        status={equipment.status}
      />
      <EquipmentMaintenanceHistory equipmentId={equipment.id} maintenances={maintenances} />
    </div>
  );
}