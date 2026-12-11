'use client';

import { openDB, IDBPDatabase } from 'idb';
import { PendingOperation } from './types';

const DB_NAME = 'burkina-ferme-offline';
const DB_VERSION = 1;
const STORE_PENDING = 'pending_operations';
const STORE_META = 'meta';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB indisponible cote serveur'));
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_PENDING)) {
          const store = db.createObjectStore(STORE_PENDING, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
      },
    });
  }
  return dbPromise;
}

export async function addPendingOperation(op: PendingOperation): Promise<void> {
  const db = await getDB();
  await db.put(STORE_PENDING, op);
}

export async function removePendingOperation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_PENDING, id);
}

export async function getPendingOperations(): Promise<PendingOperation[]> {
  const db = await getDB();
  const all = await db.getAll(STORE_PENDING);
  return all.sort(
    (a: PendingOperation, b: PendingOperation) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export async function getPendingCount(): Promise<number> {
  const db = await getDB();
  return db.count(STORE_PENDING);
}

export async function updatePendingOperation(
  id: string,
  updates: Partial<PendingOperation>,
): Promise<void> {
  const db = await getDB();
  const op = await db.get(STORE_PENDING, id);
  if (op) {
    await db.put(STORE_PENDING, { ...op, ...updates });
  }
}

export async function clearQueue(): Promise<void> {
  const db = await getDB();
  await db.clear(STORE_PENDING);
}

export async function setLastSyncAt(date: string): Promise<void> {
  const db = await getDB();
  await db.put(STORE_META, date, 'lastSyncAt');
}

export async function getLastSyncAt(): Promise<string | null> {
  const db = await getDB();
  return (await db.get(STORE_META, 'lastSyncAt')) || null;
}