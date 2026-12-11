import { cookies } from 'next/headers';
import Link from 'next/link';
import {
  Building2, Users, MessageSquare, TrendingUp, ArrowRight, Sprout, DollarSign,
} from 'lucide-react';
import AdminDemoChart from '@/components/admin/AdminDemoChart';

interface AdminStats {
  totalTenants: number;
  activeTenants: number;
  suspendedTenants: number;
  totalUsers: number;
  totalExploitations: number;
  totalLots: number;
  pendingDemoRequests: number;
  monthDemoRequests: number;
  globalSalesVolume: number;
  demoChart: { date: string; count: number }[];
}

async function getStats(): Promise<AdminStats | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getRecentDemoRequests() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return [];
  try {
    const res = await fetch((process.env.BACKEND_URL || 'http://localhost:3001/api') + '/admin/demo-requests?status=pending', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.slice(0, 5);
  } catch {
    return [];
  }
}

export default async function AdminDashboardPage() {
  const [stats, recentDemo] = await Promise.all([
    getStats(),
    getRecentDemoRequests(),
  ]);

  if (!stats) return null;

  const kpis = [
    {
      label: 'Clients (Tenants)',
      value: stats.totalTenants.toString(),
      sub: `${stats.activeTenants} actifs · ${stats.suspendedTenants} suspendus`,
      icon: Building2,
      color: 'text-blue-700 bg-blue-100',
    },
    {
      label: 'Utilisateurs totaux',
      value: stats.totalUsers.toString(),
      sub: `${stats.totalExploitations} exploitations`,
      icon: Users,
      color: 'text-violet-700 bg-violet-100',
    },
    {
      label: 'Demandes en attente',
      value: stats.pendingDemoRequests.toString(),
      sub: `${stats.monthDemoRequests} ce mois`,
      icon: MessageSquare,
      color: 'text-amber-700 bg-amber-100',
    },
    {
      label: 'Volume ventes clients',
      value: new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(stats.globalSalesVolume) + ' F',
      sub: 'Cumul toutes fermes',
      icon: DollarSign,
      color: 'text-emerald-700 bg-emerald-100',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Vue d&apos;ensemble</h1>
        <p className="text-stone-500 mt-1">Indicateurs globaux de la plateforme Burkina Ferme</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${k.color} flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-xs text-stone-500 font-medium">{k.label}</p>
              <p className="text-2xl font-bold text-stone-900">{k.value}</p>
              <p className="text-xs text-stone-400 mt-1">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Chart + demandes recentes */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-stone-900">Demandes de démo</h2>
              <p className="text-sm text-stone-500">30 derniers jours</p>
            </div>
          </div>
          <AdminDemoChart data={stats.demoChart} />
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-stone-900">À traiter</h2>
            <Link href="/admin/demo-requests" className="text-xs font-medium text-amber-700 hover:underline">
              Tout voir
            </Link>
          </div>
          {recentDemo.length === 0 ? (
            <p className="text-sm text-stone-500 py-8 text-center">Aucune demande en attente 🎉</p>
          ) : (
            <div className="space-y-2">
              {recentDemo.map((d: any) => (
                <Link
                  key={d.id}
                  href={`/admin/demo-requests`}
                  className="block p-3 rounded-lg hover:bg-stone-50 transition-colors border border-stone-100"
                >
                  <p className="text-sm font-semibold text-stone-900 truncate">{d.fullName}</p>
                  <p className="text-xs text-stone-500 truncate">{d.farmName || d.email}</p>
                  <p className="text-[10px] text-stone-400 mt-1">
                    {new Date(d.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions rapides */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/admin/tenants"
          className="group bg-white rounded-2xl border border-stone-200 p-5 hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <Building2 size={22} className="text-amber-700" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-stone-900">Gérer les clients</p>
            <p className="text-sm text-stone-500">Créer, suspendre, activer des comptes</p>
          </div>
          <ArrowRight size={18} className="text-stone-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          href="/admin/demo-requests"
          className="group bg-white rounded-2xl border border-stone-200 p-5 hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
            <MessageSquare size={22} className="text-blue-700" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-stone-900">Traiter les demandes</p>
            <p className="text-sm text-stone-500">{stats.pendingDemoRequests} demandes en attente</p>
          </div>
          <ArrowRight size={18} className="text-stone-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>
    </div>
  );
}