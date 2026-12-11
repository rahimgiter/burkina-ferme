import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import NotificationsList from '@/components/notifications/NotificationsList';
import ScanButton from '@/components/notifications/ScanButton';
import NotificationPermissionBanner from '@/components/pwa/NotificationPermissionBanner';

async function getNotifications() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/notifications', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function NotificationsPage() {
  const notifications = await getNotifications();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Notifications</h1>
            <p className="text-stone-500 mt-1">
              Alertes de votre exploitation
            </p>
          </div>
          <ScanButton />
        </div>
      </div>

      <NotificationPermissionBanner />

      <NotificationsList initialNotifications={notifications} />
    </div>
  );
}