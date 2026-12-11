'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';

export default function ProductTour({ tourCompleted }: { tourCompleted: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (tourCompleted) return;
    if (pathname !== '/dashboard') return;

    const markCompleted = async () => {
      try {
        await fetch('/api/proxy/onboarding/tour-complete', { method: 'POST' });
      } catch {}
    };

    const timer = setTimeout(() => {
      if (!document.querySelector('[data-tour="dashboard-kpis"]')) return;

      const steps: DriveStep[] = [
        {
          popover: {
            title: '👋 Bienvenue sur votre espace !',
            description: 'Visite rapide en 1 minute pour découvrir les principales fonctionnalités. Vous pouvez passer à tout moment.',
          },
        },
        {
          element: '[data-tour="sidebar-logo"]',
          popover: {
            title: 'Votre exploitation',
            description: 'Le nom et logo de votre ferme. Modifiable dans Paramètres.',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '[data-tour="sidebar-nav"]',
          popover: {
            title: '📊 Navigation',
            description: 'Élevage, Aviculture, Incubation, Santé, Stocks, Ventes, Finances, Rapports… tous vos modules ici.',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '[data-tour="notifications"]',
          popover: {
            title: '🔔 Notifications',
            description: 'Vaccinations, stocks bas, factures impayées, éclosions… toutes vos alertes ici.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '[data-tour="sync-status"]',
          popover: {
            title: '☁ Synchronisation',
            description: 'En ligne ou hors ligne, vos données se synchronisent automatiquement au retour du réseau.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '[data-tour="dashboard-kpis"]',
          popover: {
            title: '📈 Indicateurs clés',
            description: 'Effectifs, œufs, stock aliment, chiffre d\'affaires. Mis à jour en temps réel.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="dashboard-actions"]',
          popover: {
            title: '⚡ Actions rapides',
            description: 'Ponte, mortalité, distribution, vente… les gestes du quotidien en 1 clic.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '[data-tour="dashboard-modules"]',
          popover: {
            title: '🧩 Vos modules',
            description: 'Accédez à toutes les fonctionnalités de votre ferme depuis cette grille.',
            side: 'top',
            align: 'center',
          },
        },
        {
          popover: {
            title: '🎉 Félicitations !',
            description: 'Vous êtes prêt à commencer. Bonne gestion ! Vous pouvez revoir ce tutoriel dans Paramètres.',
          },
        },
      ];

      const driverObj = driver({
        showProgress: true,
        showButtons: ['next', 'previous', 'close'],
        nextBtnText: 'Suivant',
        prevBtnText: 'Précédent',
        doneBtnText: 'Terminer',
        progressText: '{{current}} / {{total}}',
        steps,
        allowClose: true,
        stagePadding: 8,
        stageRadius: 12,
        onDestroyed: () => markCompleted(),
      });

      driverObj.drive();
    }, 1200);

    return () => clearTimeout(timer);
  }, [tourCompleted, pathname]);

  return null;
}