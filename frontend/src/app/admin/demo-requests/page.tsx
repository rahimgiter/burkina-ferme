import { cookies } from 'next/headers';
import DemoRequestsList from '@/components/admin/DemoRequestsList';

async function getDemoRequests() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/admin/demo-requests', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function AdminDemoRequestsPage() {
  const requests = await getDemoRequests();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Demandes de démo</h1>
        <p className="text-stone-500 mt-1">
          {requests.length} demande(s) recue(s) via la landing page
        </p>
      </div>

      <DemoRequestsList requests={requests} />
    </div>
  );
}