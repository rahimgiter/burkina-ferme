import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard/DashboardShell';

async function fetchData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [userRes, expRes] = await Promise.all([
      fetch(`${base}/auth/me`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);

    if (!userRes.ok) return null;

    const user = await userRes.json();
    const exps = expRes.ok ? await expRes.json() : [];

    const nonDemo = exps.find((e: any) => !e.isDemo);
    const exploitation = nonDemo
      ? { id: nonDemo.id, name: nonDemo.name, logoUrl: nonDemo.logoUrl }
      : exps.length > 0
      ? { id: exps[0].id, name: exps[0].name, logoUrl: exps[0].logoUrl }
      : null;

    const hasRealExploitation = exps.some(
      (e: any) => !e.isDemo && ((e.sites?.length || 0) > 0 || (e.lots?.length || 0) > 0),
    );
    const hasDemo = exps.some((e: any) => e.isDemo);
    const totalSites = exps.reduce((s: number, e: any) => s + (e.sites?.length || 0), 0);

    const onboarding = {
      completed: user.onboardingCompleted ?? hasRealExploitation,
      tourCompleted: user.tourCompleted ?? false,
      hasDemo,
      totalSites,
    };

    return { user, exploitation, onboarding };
  } catch {
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await fetchData();
  if (!data) redirect('/login');

  return (
    <DashboardShell
      user={data.user}
      exploitation={data.exploitation}
      onboarding={data.onboarding}
    >
      {children}
    </DashboardShell>
  );
}