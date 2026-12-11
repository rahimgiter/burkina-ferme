'use client';

import { addPendingOperation, getPendingOperations, getPendingCount, removePendingOperation, updatePendingOperation, clearQueue } from './db';
import { OperationType, PendingOperation } from './types';

export function generateLocalId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  // Fallback
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

export async function queueOperation(
  type: OperationType,
  data: Record<string, any>,
): Promise<PendingOperation> {
  const op: PendingOperation = {
    id: generateLocalId(),
    type,
    data,
    createdAt: new Date().toISOString(),
    retries: 0,
  };
  await addPendingOperation(op);
  return op;
}

export { getPendingOperations, getPendingCount, removePendingOperation, updatePendingOperation, clearQueue };