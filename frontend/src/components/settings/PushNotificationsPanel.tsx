'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, CheckCircle2, Loader2, AlertCircle, BellRing } from 'lucide-react';
import {
  getCurrentState,
  subscribeToPush,
  unsubscribeFromPush,
  sendTestPush,
  isPushSupported,
} from '@/lib/push-notifications';

export default function PushNotificationsPanel() {
  const [state, setState] = useState<{
    supported: boolean;
    permission: NotificationPermission;
    subscribed: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const refresh = async () => {
    const s = await getCurrentState();
    setState(s);
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSubscribe = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await subscribeToPush(
        async () => {
          const res = await fetch('/api/proxy/push/public-key');
          if (!res.ok) throw new Error('Impossible de recuperer la cle');
          const data = await res.json();
          return data.publicKey;
        },
        async (sub) => {
          const res = await fetch('/api/proxy/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              endpoint: sub.endpoint,
              keys: sub.keys,
              userAgent: navigator.userAgent,
            }),
          });
          if (!res.ok) throw new Error('Erreur d enregistrement cote serveur');
        },
      );

      if (result.success) {
        setSuccess('Notifications push activees !');
        await refresh();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(result.error || 'Erreur');
      }
    } catch (err: any) {
      setError(err?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    setError('');
    try {
      await unsubscribeFromPush(async (endpoint) => {
        await fetch(`/api/proxy/push/unsubscribe?endpoint=${encodeURIComponent(endpoint)}`, {
          method: 'DELETE',
        });
      });
      setSuccess('Notifications desactivees');
      await refresh();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    try {
      await sendTestPush();
    } catch (err: any) {
      setError('Impossible d envoyer le test');
    }
  };

  if (!state) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center">
        <Loader2 size={24} className="animate-spin text-stone-400 mx-auto" />
      </div>
    );
  }

  if (!state.supported) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-stone-900 mb-1">
              Notifications push non disponibles
            </p>
            <p className="text-xs text-stone-500">
              Votre navigateur ne supporte pas les notifications push. Utilisez Chrome, Edge ou Firefox sur ordinateur, ou Chrome sur Android.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isGranted = state.permission === 'granted';
  const isDenied = state.permission === 'denied';
  const isSubscribed = state.subscribed;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-stone-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
          {isSubscribed ? (
            <BellRing size={20} className="text-emerald-700" />
          ) : (
            <BellOff size={20} className="text-emerald-700" />
          )}
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-stone-900">
            Notifications push
          </h2>
          <p className="text-xs text-stone-500">
            Recevez les alertes meme quand l&apos;application est fermee
          </p>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm flex items-center gap-2">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        {isDenied && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-sm flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Notifications bloquees</p>
              <p className="text-xs">
                Vous avez refuse les notifications. Pour les reactiver :
              </p>
              <ul className="text-xs list-disc list-inside mt-1 space-y-0.5">
                <li>Cliquez sur le cadenas dans la barre d&apos;adresse</li>
                <li>Autorisez les notifications</li>
                <li>Rechargez la page</li>
              </ul>
            </div>
          </div>
        )}

        {!isSubscribed && !isDenied && (
          <div>
            <p className="text-sm text-stone-600 mb-3">
              Activez les notifications push pour recevoir :
            </p>
            <ul className="text-sm text-stone-600 space-y-1.5 mb-4 ml-4 list-disc">
              <li>Rappels de vaccination</li>
              <li>Alertes de stock bas</li>
              <li>Eclosions imminentes</li>
              <li>Factures impayees</li>
              <li>Rappels de ponte quotidienne (18h)</li>
            </ul>
            <button
              onClick={handleSubscribe}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-emerald-700/20"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Activation...</>
              ) : (
                <><Bell size={16} /> Activer les notifications</>
              )}
            </button>
          </div>
        )}

        {isSubscribed && (
          <div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg mb-4 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600" />
              <p className="text-sm font-semibold text-emerald-900">
                Notifications actives sur cet appareil
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleTest}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-sm font-medium text-stone-700 transition-colors"
              >
                <BellRing size={14} />
                Envoyer un test
              </button>
              <button
                onClick={handleUnsubscribe}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-medium transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <BellOff size={14} />}
                Desactiver
              </button>
            </div>
          </div>
        )}

        <p className="text-[10px] text-stone-400 leading-relaxed pt-3 border-t border-stone-100">
          Les notifications push fonctionnent sur les navigateurs modernes (Chrome, Edge, Firefox).
          Sur iOS, l&apos;application doit etre installee sur l&apos;ecran d&apos;accueil.
        </p>
      </div>
    </div>
  );
}