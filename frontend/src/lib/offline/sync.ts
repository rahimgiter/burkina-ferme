'use client';

import { getPendingOperations, removePendingOperation, updatePendingOperation, setLastSyncAt } from './db';
import { SyncResult } from './types';

type SyncListener = (state: { pendingCount: number; isSyncing: boolean; isOnline: boolean }) => void;

let syncInProgress = false;
let listeners: SyncListener[] = [];
let lastKnownPendingCount = 0;

export function onSyncUpdate(listener: SyncListener): () => void {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function notifyListeners(pendingCount: number, isSyncing: boolean) {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  listeners.forEach((l) => {
    try {
      l({ pendingCount, isSyncing, isOnline });
    } catch {
      // ignore
    }
  });
}

export async function processQueue(): Promise<{
  success: number;
  failed: number;
  processed: number;
}> {
  if (syncInProgress) return { success: 0, failed: 0, processed: 0 };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { success: 0, failed: 0, processed: 0 };
  }

  syncInProgress = true;
  try {
    const pending = await getPendingOperations();
    lastKnownPendingCount = pending.length;
    notifyListeners(pending.length, true);

    if (pending.length === 0) {
      return { success: 0, failed: 0, processed: 0 };
    }

    // Envoyer en lots de 50 max
    const batches: typeof pending[] = [];
    for (let i = 0; i < pending.length; i += 50) {
      batches.push(pending.slice(i, i + 50));
    }

    let totalSuccess = 0;
    let totalFailed = 0;

    for (const batch of batches) {
      try {
        const res = await fetch('/api/proxy/sync/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operations: batch.map((op) => ({
              id: op.id,
              type: op.type,
              data: op.data,
              createdAt: op.createdAt,
            })),
          }),
        });

        if (!res.ok) {
          // Erreur reseau ou serveur : incrementer les retries
          for (const op of batch) {
            await updatePendingOperation(op.id, {
              retries: op.retries + 1,
              lastError: `HTTP ${res.status}`,
            });
          }
          totalFailed += batch.length;
          continue;
        }

        const data = await res.json();
        const results: SyncResult[] = data.results || [];

        for (const result of results) {
          if (result.status === 'success' || result.status === 'duplicate') {
            await removePendingOperation(result.localId);
            totalSuccess++;
          } else {
            // Erreur metier : incrementer retries
            const op = batch.find((o) => o.id === result.localId);
            if (op) {
              await updatePendingOperation(op.id, {
                retries: op.retries + 1,
                lastError: result.error,
              });
            }
            totalFailed++;
          }
        }
      } catch (err: any) {
        // Erreur reseau : incrementer tous les retries
        for (const op of batch) {
          await updatePendingOperation(op.id, {
            retries: op.retries + 1,
            lastError: err?.message || 'Erreur reseau',
          });
        }
        totalFailed += batch.length;
      }
    }

    if (totalSuccess > 0) {
      await setLastSyncAt(new Date().toISOString());
    }

    return { success: totalSuccess, failed: totalFailed, processed: pending.length };
  } finally {
    syncInProgress = false;
    const newCount = await (await import('./db')).getPendingCount();
    lastKnownPendingCount = newCount;
    notifyListeners(newCount, false);
  }
}

export function isSyncing(): boolean {
  return syncInProgress;
}