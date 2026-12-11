import { cookies } from 'next/headers';
import TenantsList from '@/components/admin/TenantsList';
import CreateTenantButton from '@/components/admin/CreateTenantButton';

async function getTenants() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/admin/tenants', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function AdminTenantsPage() {
  const tenants = await getTenants();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Clients (Tenants)</h1>
          <p className="text-stone-500 mt-1">
            {tenants.length} client(s) enregistre(s)
          </p>
        </div>
        <CreateTenantButton />
      </div>

      <TenantsList tenants={tenants} />
    </div>
  );
}