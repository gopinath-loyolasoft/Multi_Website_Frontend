import React from 'react';
import { WifiOff, CloudOff, RefreshCw, X } from 'lucide-react';
import { useNetworkStatus } from '../../contexts/NetworkStatusContext';

export const ConnectivityBanner: React.FC = () => {
  const { isOnline, isServerUnreachable, checking, checkConnection, dismissBanner } = useNetworkStatus();

  if (isOnline && !isServerUnreachable) {
    return null;
  }

  const isOffline = !isOnline;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`sticky top-0 z-50 w-full px-4 py-2.5 text-xs font-medium border-b transition-colors ${
        isOffline
          ? 'bg-slate-900 text-white border-slate-700'
          : 'bg-amber-50 dark:bg-amber-950/80 text-amber-900 dark:text-amber-100 border-amber-200 dark:border-amber-800/80'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isOffline ? (
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <CloudOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span className="truncate">
            {isOffline
              ? "You're offline. Please check your internet connection — changes may not be saved."
              : 'Having trouble reaching the server right now. Some data may be unavailable.'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => checkConnection()}
            disabled={checking}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer disabled:opacity-60 ${
              isOffline
                ? 'bg-white/15 hover:bg-white/25 text-white'
                : 'bg-amber-200/70 hover:bg-amber-200 dark:bg-amber-900/70 dark:hover:bg-amber-800 text-amber-900 dark:text-amber-100'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking...' : 'Retry'}</span>
          </button>

          {!isOffline && (
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss connection notice"
              className="p-1 rounded-md opacity-70 hover:opacity-100 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
