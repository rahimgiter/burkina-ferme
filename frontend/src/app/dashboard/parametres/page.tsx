import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SettingsTabs from '@/components/settings/SettingsTabs';
import PushNotificationsPanel from '@/components/settings/PushNotificationsPanel';
import DemoModePanel from '@/components/settings/DemoModePanel';
import TutorialPanel from '@/components/settings/TutorialPanel';

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [explRes, usersRes, subRes] = await Promise.all([
      fetch(`${base}/settings/exploitation`, { headers, cache: 'no-store' }),
      fetch(`${base}/settings/users`, { headers, cache: 'no-store' }),
      fetch(`${base}/settings/subscription`, { headers, cache: 'no-store' }),
    ]);

    return {
      exploitation: explRes.ok ? await explRes.json() : null,
      users: usersRes.ok ? await usersRes.json() : [],
      subscription: subRes.ok ? await subRes.json() : null,
    };
  } catch {
    return null;
  }
}

export default async function ParametresPage() {
  const data = await fetchData();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Parametres</h1>
          <p className="text-stone-500 mt-1">
            Personnalisez votre exploitation et gerez votre equipe
          </p>
        </div>
      </div>

      {data && (
        <SettingsTabs
          exploitation={data.exploitation}
          users={data.users}
          subscription={data.subscription}
        />
      )}
    </div>
  );
}