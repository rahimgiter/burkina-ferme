import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Bird, Egg, Package, Wallet, AlertTriangle, Syringe, TrendingUp,
  Sprout, HeartPulse, ShoppingCart, Users, Wrench, BarChart3, Activity, ArrowRight, Calendar, Clock,
} from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import ProductionChart from '@/components/dashboard/ProductionChart';
import NotificationPermissionBanner from '@/components/pwa/NotificationPermissionBanner';

const QUICK_ACTIONS = [
  { label: 'Saisir la ponte', icon: Egg, href: '/dashboard/aviculture/ponte', color: 'bg-emerald-600 hover:bg-emerald-700' },
  { label: 'Declarer mortalite', icon: AlertTriangle, href: '/dashboard/elevage/mortalite', color: 'bg-rose-600 hover:bg-rose-700' },
  { label: 'Distribuer aliment', icon: Package, href: '/dashboard/stocks/sortie', color: 'bg-amber-600 hover:bg-amber-700' },
  { label: 'Nouvelle vente', icon: ShoppingCart, href: '/dashboard/ventes/nouvelle', color: 'bg-blue-600 hover:bg-blue-700' },
];

const MODULES = [
  { label: 'Agriculture', icon: Sprout, href: '/dashboard/exploitations', desc: 'Parcelles, campagnes, recoltes', color: 'text-emerald-700 bg-emerald-50' },
  { label: 'Elevage', icon: Bird, href: '/dashboard/elevage', desc: 'Animaux, lots, reproduction', color: 'text-orange-700 bg-orange-50' },
  { label: 'Aviculture', icon: Egg, href: '/dashboard/aviculture', desc: 'Ponte, incubation, poussins', color: 'text-amber-700 bg-amber-50' },
  { label: 'Sante animale', icon: HeartPulse, href: '/dashboard/sante', desc: 'Vaccinations, traitements', color: 'text-rose-700 bg-rose-50' },
  { label: 'Stocks', icon: Package, href: '/dashboard/stocks', desc: 'Magasins, mouvements, inventaires', color: 'text-blue-700 bg-blue-50' },
  { label: 'Finances', icon: Wallet, href: '/dashboard/finances', desc: 'Recettes, depenses, marges', color: 'text-violet-700 bg-violet-50' },
  { label: 'Personnel', icon: Users, href: '/dashboard/personnel', desc: 'Employes, taches, plannings', color: 'text-teal-700 bg-teal-50' },
  { label: 'Rapports', icon: BarChart3, href: '/dashboard/rapports', desc: 'Analyses, exports, comparaisons', color: 'text-indigo-700 bg-indigo-50' },
];

async function fetchDashboardData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const res = await fetch(`${base}/dashboard/stats`, { headers, cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const stats = await fetchDashboardData();

  if (!stats) {
    redirect('/login');
  }

  const formatCurrency = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(2)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
    return n.toString();
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white animate-fade-in-up">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40 animate-float" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-300 rounded-full blur-3xl -ml-32 -mb-32" />
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-emerald-200 text-sm font-medium mb-1">Vue d'ensemble</p>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Bienvenue sur votre tableau de bord 👋
            </h1>
            <p className="text-emerald-100/80 text-sm max-w-xl">
              {stats.hasData
                ? 'Suivez vos productions, vos stocks et vos finances en temps reel.'
                : 'Votre exploitation est prete. Commencez par ajouter vos sites et vos premiers lots.'}
            </p>
          </div>
          <Link
            href="/dashboard/rapports"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm hover:bg-white/20 border border-white/20 rounded-lg text-sm font-medium transition-all self-start sm:self-auto"
          >
            <BarChart3 size={16} />
            Voir les rapports
          </Link>
        </div>
      </div>

      <NotificationPermissionBanner />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Effectif total"
          value={stats.totalAnimals.toLocaleString('fr-FR')}
          unit="sujets"
          trend={{ value: 0, label: stats.totalAnimals === 0 ? 'aucun lot' : 'actifs' }}
          icon={Bird}
          color="emerald"
          delay={100}
        />
        <StatCard
          label="Oeufs aujourd'hui"
          value={stats.eggsToday.toLocaleString('fr-FR')}
          unit="oeufs"
          trend={{ value: stats.eggsTrend, label: 'vs hier' }}
          icon={Egg}
          color="amber"
          delay={200}
        />
        <StatCard
          label="Stock aliment"
          value={Math.round(stats.feedStock).toString()}
          unit="unites"
          trend={{ value: 0, label: 'total' }}
          icon={Package}
          color="rose"
          delay={300}
        />
        <StatCard
          label="Chiffre d'affaires"
          value={formatCurrency(stats.revenue)}
          unit="XOF"
          trend={{ value: 0, label: 'ce mois' }}
          icon={Wallet}
          color="blue"
          delay={400}
        />
      </div>

      {/* Graphique + Activites */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6 animate-fade-in-up delay-500">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-stone-900">Production d'oeufs</h2>
              <p className="text-sm text-stone-500">7 derniers jours</p>
            </div>
          </div>
          <ProductionChart />
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6 animate-fade-in-up delay-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-stone-900">Activites recentes</h2>
            <Link href="/dashboard/rapports" className="text-xs font-medium text-emerald-700 hover:underline">
              Tout voir
            </Link>
          </div>
          {stats.hasData ? (
            <div className="space-y-3">
              <p className="text-sm text-stone-500 text-center py-4">Les activites apparaitront ici</p>
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock size={32} className="text-stone-300 mx-auto mb-3" />
              <p className="text-sm text-stone-500">Aucune activite pour le moment</p>
              <p className="text-xs text-stone-400 mt-1">Commencez par saisir une ponte</p>
            </div>
          )}
        </div>
      </div>

      {/* Actions rapides */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6 animate-fade-in-up delay-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Actions rapides</h2>
            <p className="text-sm text-stone-500">Les gestes du quotidien en 1 clic</p>
          </div>
          <Activity size={20} className="text-stone-400" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action, i) => {
            const Icon = action.icon;
            return (
              <Link
                key={i}
                href={action.href}
                className={`${action.color} text-white rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-center transition-all hover:scale-105 hover:shadow-lg active:scale-95 min-h-[100px]`}
              >
                <Icon size={24} />
                <span className="text-xs font-semibold leading-tight">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Alertes */}
      {stats.alertCount > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-stone-900">Alertes & rappels</h2>
              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                {stats.alertCount}
              </span>
            </div>
            <Link href="/dashboard/notifications" className="text-xs font-medium text-emerald-700 hover:underline">
              Tout gerer
            </Link>
          </div>
          <p className="text-sm text-stone-600">
            Vous avez {stats.alertCount} alerte(s) non lue(s).
          </p>
        </div>
      )}

      {/* Modules */}
      <div className="animate-fade-in-up delay-800">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-stone-900">Vos modules</h2>
          <p className="text-sm text-stone-500">Accedez a toutes les fonctionnalites de votre ferme</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="bg-white rounded-xl border border-stone-200 p-4 hover:border-emerald-300 hover:shadow-md transition-all card-hover group"
              >
                <div className={`w-10 h-10 rounded-lg ${mod.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon size={20} />
                </div>
                <p className="font-semibold text-stone-900 text-sm mb-0.5">{mod.label}</p>
                <p className="text-xs text-stone-500">{mod.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}