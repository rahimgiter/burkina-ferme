import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import EmployeeDetailHeader from '@/components/personnel/EmployeeDetailHeader';
import EmployeeDetailStats from '@/components/personnel/EmployeeDetailStats';
import EmployeeTasksList from '@/components/personnel/EmployeeTasksList';

async function getEmployee(id: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/personnel/employees/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) redirect('/dashboard/personnel');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/dashboard/personnel"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour au personnel
      </Link>

      <EmployeeDetailHeader employee={employee} />
      <EmployeeDetailStats stats={employee.stats} />
      <EmployeeTasksList tasks={employee.tasks} />
    </div>
  );
}