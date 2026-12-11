'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  Sprout,
  Bird,
  Egg,
  HeartPulse,
  Package,
  Wallet,
  Users,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  WifiOff,
  Shield,
  Sparkles,
  TrendingUp,
  Clock,
  Zap,
} from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import HeroCarousel from '@/components/landing/HeroCarousel';
import Footer from '@/components/landing/Footer';
import AnimateInView from '@/components/landing/AnimateInView';

const MODULES = [
  { icon: Sprout, title: 'Agriculture', desc: 'Parcelles, campagnes, intrants, récoltes et rendements.', color: 'from-emerald-500 to-green-600' },
  { icon: Bird, title: 'Élevage', desc: 'Animaux, lots, reproduction, naissances et mortalité.', color: 'from-orange-500 to-amber-600' },
  { icon: Egg, title: 'Aviculture & Ponte', desc: 'Bandes, ponte quotidienne, incubation et poussins.', color: 'from-amber-500 to-yellow-600' },
  { icon: HeartPulse, title: 'Santé animale', desc: 'Vaccinations, traitements, délais d\'attente et biosécurité.', color: 'from-rose-500 to-red-600' },
  { icon: Package, title: 'Stocks', desc: 'Magasins, mouvements, inventaires et péremptions.', color: 'from-blue-500 to-cyan-600' },
  { icon: Wallet, title: 'Finances', desc: 'Dépenses, recettes, marges et clôture de période.', color: 'from-violet-500 to-purple-600' },
  { icon: Users, title: 'Personnel & Tâches', desc: 'Employés, tâches, plannings et exécution.', color: 'from-teal-500 to-emerald-600' },
  { icon: BarChart3, title: 'Rapports', desc: 'Tableaux de bord, indicateurs et exports PDF/Excel.', color: 'from-indigo-500 to-blue-600' },
];

const FEATURES = [
  {
    icon: Smartphone,
    title: 'Mobile & tablette',
    desc: 'Interface responsive conçue pour une utilisation terrain, même sur smartphone d\'entrée de gamme.',
  },
  {
    icon: WifiOff,
    title: 'Fonctionne hors ligne',
    desc: 'Continuez à saisir vos données sans connexion. Synchronisation automatique au retour du réseau.',
  },
  {
    icon: Shield,
    title: 'Données isolées',
    desc: 'Chaque exploitation est strictement séparée des autres. Vos données restent les vôtres.',
  },
  {
    icon: Zap,
    title: 'Saisie ultra-rapide',
    desc: 'Ponte en moins de 30 secondes. Conçu pour le terrain, pas pour les informaticiens.',
  },
];

export default function LandingPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', farmName: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('http://localhost:3001/api/demo-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('success');
        setForm({ fullName: '', email: '', phone: '', farmName: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      <Navbar />

      <HeroCarousel />

      {/* Trust bar */}
      <section className="bg-white border-b border-stone-100 py-8">
        <AnimateInView>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 text-stone-500">
              {[
                { value: '500+', label: 'Exploitations visées' },
                { value: '2000+', label: 'Utilisateurs' },
                { value: '10', label: 'Modules intégrés' },
                { value: '100%', label: 'Adapté au terrain' },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <p className="text-3xl font-extrabold text-emerald-800">{s.value}</p>
                  <p className="text-xs uppercase tracking-wider font-medium mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </AnimateInView>
      </section>

      {/* Features */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateInView>
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full uppercase tracking-wider mb-4">
                Pourquoi Burkina Ferme
              </span>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-stone-900 mb-4">
                Pensé pour le terrain
              </h2>
              <p className="text-lg text-stone-600 max-w-2xl mx-auto">
                Une plateforme conçue avec et pour les exploitants burkinabè.
                Simple, rapide, fiable — même sans internet.
              </p>
            </div>
          </AnimateInView>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <AnimateInView key={i} delay={i * 0.1}>
                  <div className="card-3d bg-white p-6 rounded-2xl border border-stone-200 h-full">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/30">
                      <Icon size={26} className="text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 mb-2">{f.title}</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </AnimateInView>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules grid */}
      <section id="modules" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateInView>
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full uppercase tracking-wider mb-4">
                10 modules intégrés
              </span>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-stone-900 mb-4">
                Tout votre métier, dans un seul outil
              </h2>
              <p className="text-lg text-stone-600 max-w-2xl mx-auto">
                Activez uniquement les modules dont vous avez besoin.
                Tout le reste reste disponible quand vous en aurez besoin.
              </p>
            </div>
          </AnimateInView>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MODULES.map((m, i) => {
              const Icon = m.icon;
              return (
                <AnimateInView key={i} delay={i * 0.05}>
                  <div className="card-3d group bg-white p-6 rounded-2xl border border-stone-200 h-full relative overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${m.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                    <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center mb-4 shadow-lg`}>
                      <Icon size={22} className="text-white" />
                    </div>
                    <h3 className="relative text-base font-bold text-stone-900 mb-2">{m.title}</h3>
                    <p className="relative text-sm text-stone-600 leading-relaxed">{m.desc}</p>
                  </div>
                </AnimateInView>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / Story */}
      <section className="py-24 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-amber-400 rounded-full blur-3xl opacity-10" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
          <AnimateInView direction="left">
            <div>
              <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 text-emerald-100 text-xs font-bold rounded-full uppercase tracking-wider mb-6">
                Notre mission
              </span>
              <h2 className="text-4xl sm:text-5xl font-extrabold mb-6 leading-tight">
                Faire décoller l&apos;agriculture
                <br />
                <span className="text-amber-300">burkinabè.</span>
              </h2>
              <p className="text-lg text-emerald-100/80 mb-6 leading-relaxed">
                Nous croyons qu&apos;un paysan informé est un paysan qui prospère.
                Burkina Ferme met la puissance du numérique entre les mains de
                chaque exploitant, sans besoin d&apos;ordinateur ni de formation longue.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Réduire les pertes et les oublis',
                  'Automatiser les rappels et alertes',
                  'Mesurer les performances et la rentabilité',
                  'Reprendre les données existantes (Excel/CSV)',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={22} className="text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-emerald-50/90">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/a-propos"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-900 font-bold rounded-xl hover:bg-amber-100 transition-all hover:scale-105"
              >
                En savoir plus
                <ArrowRight size={18} />
              </Link>
            </div>
          </AnimateInView>

          <AnimateInView direction="right" delay={0.2}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: TrendingUp, value: '+30%', label: 'Gain de productivité visé' },
                { icon: Clock, value: '<30s', label: 'Pour saisir la ponte' },
                { icon: Sparkles, value: '10', label: 'Modules disponibles' },
                { icon: Shield, value: '100%', label: 'Données sécurisées' },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div
                    key={i}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all hover:scale-105"
                  >
                    <Icon size={28} className="text-amber-300 mb-3" />
                    <p className="text-3xl font-extrabold text-white">{s.value}</p>
                    <p className="text-sm text-emerald-100/70 mt-1">{s.label}</p>
                  </div>
                );
              })}
            </div>
          </AnimateInView>
        </div>
      </section>

      {/* Demo form */}
      <section id="demo" className="py-24 bg-stone-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateInView>
            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl shadow-emerald-950/5 border border-stone-200">
              <div className="text-center mb-8">
                <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full uppercase tracking-wider mb-4">
                  Démo gratuite
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mb-3">
                  Essayez Burkina Ferme
                </h2>
                <p className="text-stone-600">
                  Remplissez ce formulaire. Nous vous contactons sous 48h pour une démo personnalisée.
                </p>
              </div>

              {status === 'success' ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={32} className="text-emerald-600" />
                  </div>
                  <p className="text-lg font-bold text-emerald-900 mb-1">Demande bien reçue !</p>
                  <p className="text-sm text-emerald-700">
                    Nous vous recontactons sous 48h au numéro fourni.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-2">
                        Nom complet *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-2">
                        Email *
                      </label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-2">
                        Téléphone *
                      </label>
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-stone-700 mb-2">
                        Nom de la ferme
                      </label>
                      <input
                        type="text"
                        value={form.farmName}
                        onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-2">
                      Message (optionnel)
                    </label>
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-gradient-to-r from-emerald-700 to-green-700 hover:from-emerald-800 hover:to-green-800 text-white font-bold py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-60 btn-shine relative overflow-hidden"
                  >
                    {status === 'loading' ? 'Envoi en cours...' : 'Envoyer ma demande'}
                  </button>
                  {status === 'error' && (
                    <p className="text-red-600 text-sm text-center">
                      Une erreur est survenue. Vérifiez que le serveur est bien accessible.
                    </p>
                  )}
                </form>
              )}
            </div>
          </AnimateInView>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-r from-emerald-700 via-emerald-800 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-300 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <AnimateInView>
          <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
              Prêt à transformer votre ferme ?
            </h2>
            <p className="text-lg text-emerald-100/90 mb-8 max-w-2xl mx-auto">
              Rejoignez les exploitants qui modernisent leur gestion avec Burkina Ferme.
              Démo gratuite, sans engagement.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="#demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-emerald-900 font-bold rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-2xl btn-shine relative overflow-hidden"
              >
                Demander une démo
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </AnimateInView>
      </section>

      <Footer />
    </>
  );
}