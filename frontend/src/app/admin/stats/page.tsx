import { cookies } from 'next/headers';
import { Building2, Users, Sprout, TrendingUp } from 'lucide-react';

async function getStats() {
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

export default async function AdminStatsPage() {
  const stats = await getStats();
  if (!stats) return null;

  const formatXOF = (n: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Statistiques</h1>
        <p className="text-stone-500 mt-1">Vue globale de la plateforme</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tenants totaux', value: stats.totalTenants, icon: Building2, color: 'text-blue-700 bg-blue-100' },
          { label: 'Utilisateurs', value: stats.totalUsers, icon: Users, color: 'text-violet-700 bg-violet-100' },
          { label: 'Exploitations', value: stats.totalExploitations, icon: Sprout, color: 'text-emerald-700 bg-emerald-100' },
          { label: 'Lots d\'animaux', value: stats.totalLots, icon: TrendingUp, color: 'text-amber-700 bg-amber-100' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${k.color} flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-xs text-stone-500 font-medium">{k.label}</p>
              <p className="text-2xl font-bold text-stone-900">{k.value}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-stone-900 mb-4">Volume global des ventes clients</h2>
        <p className="text-4xl font-extrabold text-emerald-700">{formatXOF(stats.globalSalesVolume)}</p>
        <p className="text-sm text-stone-500 mt-2">
          Cumul de toutes les ventes facturees par l&apos;ensemble des clients de la plateforme.
          Ces montants sont des indicateurs d&apos;usage, pas des revenus de Burkina Ferme.
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <p className="text-sm text-amber-900">
          <strong>Rappel :</strong> les abonnements des clients sont encaisses hors plateforme
          et enregistres manuellement. La plateforme ne traite aucun paiement en ligne.
        </p>
      </div>
    </div>
  );
}