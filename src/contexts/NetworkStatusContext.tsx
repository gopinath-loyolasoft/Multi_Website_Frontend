import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient, CONNECTION_STATUS_EVENT, ApiErrorKind } from '../services/apiClient';

interface NetworkStatusContextType {
  isOnline: boolean;
  isServerUnreachable: boolean;
  errorKind: ApiErrorKind | null;
  checking: boolean;
  checkConnection: () => Promise<boolean>;
  dismissBanner: () => void;
}

const NetworkStatusContext = createContext<NetworkStatusContextType | undefined>(undefined);

export const NetworkStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isServerUnreachable, setIsServerUnreachable] = useState<boolean>(false);
  const [errorKind, setErrorKind] = useState<ApiErrorKind | null>(null);
  const [checking, setChecking] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      setErrorKind('OFFLINE');
      return false;
    }

    try {
      setChecking(true);
      await apiClient.get('/site/config');
      setIsOnline(true);
      setIsServerUnreachable(false);
      setErrorKind(null);
      setDismissed(false);
      return true;
    } catch {
      return false;
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setDismissed(false);
      checkConnection();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setErrorKind('OFFLINE');
      setDismissed(false);
    };

    const handleApiStatus = (event: Event) => {
      const customEvent = event as CustomEvent<{ reachable: boolean; kind?: ApiErrorKind }>;
      if (customEvent.detail?.reachable) {
        setIsServerUnreachable(false);
        setErrorKind(null);
        setDismissed(false);
      } else {
        setIsServerUnreachable(true);
        setErrorKind(customEvent.detail?.kind || 'SERVER_UNREACHABLE');
        setDismissed(false);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener(CONNECTION_STATUS_EVENT, handleApiStatus);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener(CONNECTION_STATUS_EVENT, handleApiStatus);
    };
  }, [checkConnection]);

  const dismissBanner = useCallback(() => {
    setDismissed(true);
  }, []);

  return (
    <NetworkStatusContext.Provider
      value={{
        isOnline,
        isServerUnreachable: dismissed ? false : isServerUnreachable,
        errorKind,
        checking,
        checkConnection,
        dismissBanner,
      }}
    >
      {children}
    </NetworkStatusContext.Provider>
  );
};

export const useNetworkStatus = (): NetworkStatusContextType => {
  const ctx = useContext(NetworkStatusContext);
  if (!ctx) {
    throw new Error('useNetworkStatus must be used within NetworkStatusProvider');
  }
  return ctx;
};
