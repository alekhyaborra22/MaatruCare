import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SyncStatus } from '../types';

interface NetworkSyncContextType {
  isOnline: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  pendingSyncCount: number;
  triggerManualSync: () => Promise<void>;
  simulateOfflineToggle: (forceOffline?: boolean) => void;
}

const NetworkSyncContext = createContext<NetworkSyncContextType | undefined>(undefined);

export const NetworkSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('online_synced');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(new Date().toISOString());
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  const handleOnline = useCallback(() => {
    setIsOnline(true);
    setSyncStatus('online_syncing');
    setTimeout(() => {
      setSyncStatus('online_synced');
      setLastSyncedAt(new Date().toISOString());
      setPendingSyncCount(0);
    }, 1200);
  }, []);

  const handleOffline = useCallback(() => {
    setIsOnline(false);
    setSyncStatus('offline_cached');
  }, []);

  useEffect(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  const triggerManualSync = async () => {
    if (!isOnline) {
      setSyncStatus('offline_cached');
      return;
    }
    setSyncStatus('online_syncing');
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      setSyncStatus('online_synced');
      setLastSyncedAt(new Date().toISOString());
      setPendingSyncCount(0);
    } catch {
      setSyncStatus('sync_failed');
    }
  };

  const simulateOfflineToggle = (forceOffline?: boolean) => {
    const nextState = forceOffline !== undefined ? !forceOffline : !isOnline;
    if (nextState) {
      handleOnline();
    } else {
      handleOffline();
    }
  };

  return (
    <NetworkSyncContext.Provider
      value={{
        isOnline,
        syncStatus,
        lastSyncedAt,
        pendingSyncCount,
        triggerManualSync,
        simulateOfflineToggle,
      }}
    >
      {children}
    </NetworkSyncContext.Provider>
  );
};

export function useNetworkSync(): NetworkSyncContextType {
  const context = useContext(NetworkSyncContext);
  if (!context) {
    throw new Error('useNetworkSync must be used within a NetworkSyncProvider');
  }
  return context;
}
