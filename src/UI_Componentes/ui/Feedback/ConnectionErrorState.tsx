import React from 'react';
import { WifiOff, CloudOff, AlertCircle, RefreshCw } from 'lucide-react';

export interface ConnectionErrorStateProps {
  /** Whether the user is offline or server is unreachable; auto-detects navigator.onLine if omitted */
  variant?: 'offline' | 'server' | 'generic';
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export const ConnectionErrorState: React.FC<ConnectionErrorStateProps> = ({
  variant,
  title,
  message,
  onRetry,
  retrying = false,
  className = '',
}) => {
  const isOffline =
    variant === 'offline' ||
    (variant === undefined && typeof navigator !== 'undefined' && !navigator.onLine);
  const isServer = variant === 'server' || (variant === undefined && !isOffline);

  const Icon = isOffline ? WifiOff : isServer ? CloudOff : AlertCircle;

  const resolvedTitle =
    title ||
    (isOffline
      ? 'No Internet Connection'
      : isServer
        ? 'Unable to Reach Server'
        : 'Something Went Wrong');

  const resolvedMessage =
    message ||
    (isOffline
      ? 'Please check your Wi-Fi or mobile data connection and try again.'
      : isServer
        ? "We're having trouble connecting right now. Please try again in a moment."
        : 'Unable to load this content right now. Please try again.');

  return (
    <div
      className={`py-14 px-6 text-center flex flex-col items-center justify-center gap-3 ${className}`}
      role="alert"
    >
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
          isOffline
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-900/60'
        }`}
      >
        <Icon className="w-6 h-6" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{resolvedTitle}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {resolvedMessage}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
          <span>{retrying ? 'Retrying...' : 'Try Again'}</span>
        </button>
      )}
    </div>
  );
};
