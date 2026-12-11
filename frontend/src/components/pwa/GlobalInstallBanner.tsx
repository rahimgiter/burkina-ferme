'use client';

import { useEffect, useState } from 'react';
import { Download, X, Smartphone, Apple, Info, Copy, Check } from 'lucide-react';
import { usePwaInstall } from '@/lib/use-pwa-install';

const DISMISS_KEY = 'bf-install-banner-dismissed';
const DISMISS_DURATION = 24 * 60 * 60 * 1000; // 24h
const SHOW_DELAY = 4000; // afficher apres 4s

export default function GlobalInstallBanner() {
  const { canInstall, installed, mounted, prompt, instructions } = usePwaInstall();
  const [visible, setVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [copied, setCopied] = useState(false);

  // Detecter iOS
  const [isIOS, setIsIOS] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
  }, []);

  useEffect(() => {
    if (!mounted || installed) return;

    // Verifier localStorage
    const dismissedAt = localStorage.getItem(DISMISS_KEY);
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < DISMISS_DURATION) return;
      localStorage.removeItem(DISMISS_KEY);
    }

    // Afficher apres un delai
    const timer = setTimeout(() => {
      if (!installed) setVisible(true);
    }, SHOW_DELAY);

    return () => clearTimeout(timer);
  }, [mounted, installed]);

  // Ne pas afficher si deja installe
  if (!mounted || installed || !visible) return null;

  const handleInstall = async () => {
    const result = await prompt();
    if (result === 'accepted' || result === 'dismissed') {
      setVisible(false);
    } else if (result === 'unavailable') {
      // Le prompt n'est pas dispo : montrer les instructions manuelles
      setShowInstructions(true);
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] p-3 sm:p-4 pointer-events-none animate-fade-in-up">
      <div className="max-w-lg mx-auto pointer-events-auto">
        <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl shadow-2xl border border-emerald-700/50 p-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl" />

          <button
            onClick={handleDismiss}
            className="absolute top-2 right-2 p-1.5 rounded-lg hover:bg-white/10 transition-colors z-10"
            aria-label="Fermer"
          >
            <X size={16} className="text-emerald-200" />
          </button>

          <div className="relative flex items-start gap-3 pr-6">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
              {isIOS ? (
                <Apple size={22} className="text-white" />
              ) : (
                <Smartphone size={22} className="text-white" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm mb-1">Installer Burkina Ferme</p>

              {!showInstructions ? (
                <>
                  <p className="text-xs text-emerald-100/80 mb-3 leading-relaxed">
                    Accedez a votre ferme depuis l&apos;ecran d&apos;accueil. Plus rapide,
                    fonctionne hors ligne.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleInstall}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-emerald-900 text-xs font-bold hover:bg-emerald-50 transition-colors"
                    >
                      <Download size={14} />
                      Installer
                    </button>
                    <button
                      onClick={() => setShowInstructions(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-700/60 text-emerald-100 text-xs font-medium hover:bg-white/10 transition-colors"
                    >
                      <Info size={12} />
                      Comment ?
                    </button>
                  </div>

                  {!canInstall && (
                    <p className="text-[10px] text-emerald-200/60 mt-2">
                      L&apos;installation directe n&apos;est pas disponible sur ce navigateur.
                      Cliquez sur &laquo; Comment ? &raquo; pour les instructions.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-xs text-emerald-100/80 mb-2 font-semibold">
                    Instructions pour {instructions.name} :
                  </p>
                  <ol className="text-xs text-emerald-100/80 space-y-1 mb-3 ml-4 list-decimal">
                    {instructions.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-xs font-medium hover:bg-white/20 transition-colors"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'URL copiee !' : 'Copier l\'URL'}
                    </button>
                    <button
                      onClick={() => setShowInstructions(false)}
                      className="px-3 py-2 rounded-lg border border-emerald-700/60 text-emerald-100 text-xs font-medium hover:bg-white/10 transition-colors"
                    >
                      Retour
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}