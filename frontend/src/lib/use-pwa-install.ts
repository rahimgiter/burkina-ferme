'use client';

import { useEffect, useState } from 'react';
import {
  canPrompt,
  getBrowserInstructions,
  isInstalled,
  promptInstall,
  subscribe,
} from './pwa-install';

export function usePwaInstall() {
  const [state, setState] = useState({
    canInstall: false,
    installed: true,
    mounted: false,
  });

  useEffect(() => {
    // Sync initial
    setState({
      canInstall: canPrompt(),
      installed: isInstalled(),
      mounted: true,
    });

    // Abonnement aux changements
    return subscribe(() => {
      setState({
        canInstall: canPrompt(),
        installed: isInstalled(),
        mounted: true,
      });
    });
  }, []);

  return {
    ...state,
    prompt: promptInstall,
    instructions: getBrowserInstructions(),
  };
}