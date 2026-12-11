'use client';

import { useEffect, useState } from 'react';
import {
  setupPwaListeners,
  isPwaInstalled,
  canPromptInstall,
  promptInstall,
  getInstallInstructions,
  type PromptResult,
} from './pwa-install';

export function usePwaInstall() {
  const [mounted, setMounted] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    setMounted(true);
    setupPwaListeners();
    setInstalled(isPwaInstalled());
    setCanInstall(canPromptInstall());

    const refresh = () => setCanInstall(canPromptInstall());
    const onInstalled = () => {
      setInstalled(true);
      setCanInstall(false);
    };

    window.addEventListener('pwa-install-available', refresh);
    window.addEventListener('pwa-installed', onInstalled);
    window.addEventListener('appinstalled', onInstalled);

    // Re-check si le prompt est arrivé après ce composant
    const t = setInterval(refresh, 1500);
    setTimeout(() => clearInterval(t), 15000);

    return () => {
      window.removeEventListener('pwa-install-available', refresh);
      window.removeEventListener('pwa-installed', onInstalled);
      window.removeEventListener('appinstalled', onInstalled);
      clearInterval(t);
    };
  }, []);

  const prompt = async (): Promise<PromptResult> => promptInstall();
  const instructions = getInstallInstructions();

  return { mounted, installed, canInstall, prompt, instructions };
}
