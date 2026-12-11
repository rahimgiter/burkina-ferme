export type OperationType = 'egg_collection' | 'animal_movement';

export interface PendingOperation {
  id: string; // UUID genere cote client
  type: OperationType;
  data: Record<string, any>;
  createdAt: string;
  retries: number;
  lastError?: string;
}

export interface SyncResult {
  localId: string;
  status: 'success' | 'duplicate' | 'error';
  serverId?: string;
  error?: string;
}

export interface SyncStatus {
  pendingCount: number;
  isSyncing: boolean;
  isOnline: boolean;
  lastSyncAt: string | null;
}