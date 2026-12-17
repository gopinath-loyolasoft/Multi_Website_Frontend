import axios from 'axios';

// Read API Base URL from the active environment configuration (.env.development / .env.production)
export const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    // Optional developer override in browser localStorage (for testing)
    const override = localStorage.getItem('API_URL_OVERRIDE');
    if (override) return override;
  }

  // Pure environment-driven configuration from .env file
  return import.meta.env.VITE_API_BASE_URL || '/api/v1';
};

export const API_BASE_URL = getApiBaseUrl();

// Check if current hostname is the root platform host (SuperAdmin control plane)
export const isPlatformRootHost = (): boolean => {
  if (typeof window === 'undefined') return true;
  const hostname = window.location.hostname.toLowerCase();
  const configuredRoot = (import.meta.env.VITE_PLATFORM_ROOT_HOST || '').toLowerCase();
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === 'admin.localhost' ||
    hostname === 'schoolsite.loyolasoft.com' ||
    (configuredRoot !== '' && hostname === configuredRoot)
  );
};

// Determine active tenant domain: Hostname if on college domain (e.g. kts.localhost, kts.loyolasoft.com, testwebsitecollege.com), or localStorage override, or default 'rnc.localhost'
export const getActiveTenantDomain = (): string => {
  if (typeof window === 'undefined') return 'rnc.localhost';
  const hostname = window.location.hostname.toLowerCase();
  if (hostname && !isPlatformRootHost()) {
    return hostname;
  }
  return localStorage.getItem('override_tenant_domain') || 'rnc.localhost';
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  const tenantDomain = getActiveTenantDomain();
  config.headers['X-Tenant-Domain'] = tenantDomain;

  const token = localStorage.getItem('college_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type ApiErrorKind = 'OFFLINE' | 'SERVER_UNREACHABLE' | 'TIMEOUT' | 'HTTP_ERROR';

export const CONNECTION_STATUS_EVENT = 'app:connection-status';

const emitConnectionStatus = (reachable: boolean, kind?: ApiErrorKind) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CONNECTION_STATUS_EVENT, { detail: { reachable, kind } })
    );
  }
};

export const isConnectionError = (error: any): boolean => {
  if (!error) return false;
  if (error.isConnectionError) return true;
  const status = error.response?.status;
  return (
    error.message === 'Network Error' ||
    error.code === 'ECONNABORTED' ||
    !error.response ||
    status === 0 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
};

export const getApiErrorKind = (error: any): ApiErrorKind => {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'OFFLINE';
  }
  if (!error) return 'HTTP_ERROR';
  if (error.code === 'ECONNABORTED') return 'TIMEOUT';
  const status = error.response?.status;
  if (!error.response || status === 0 || status === 502 || status === 503 || status === 504 || error.message === 'Network Error') {
    return 'SERVER_UNREACHABLE';
  }
  return 'HTTP_ERROR';
};

// Helper to extract a clear, human-readable reason why an operation or deletion failed
export const getApiErrorMessage = (error: any, fallback = 'Something went wrong. Please try again.'): string => {
  if (!error) return fallback;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You appear to be offline. Please check your internet connection and try again.';
  }

  // 1. Direct server-provided explanation (business rule, validation, constraint message)
  const serverMsg = error.response?.data?.message || error.response?.data?.error;
  if (serverMsg && typeof serverMsg === 'string' && serverMsg.trim() !== '') {
    return serverMsg;
  }

  const status = error.response?.status;
  const method = (error.config?.method || 'GET').toUpperCase();

  // 2. Network, timeout, or gateway unavailability — never expose internal URLs/ports in the UI
  if (isConnectionError(error)) {
    const targetBase = getApiBaseUrl();
    console.warn(`[API Connection Error] ${method} ${targetBase}${error.config?.url || ''}`, error.message || status);
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please check your connection and try again.';
    }
    return 'Unable to connect to the server right now. Please try again in a moment.';
  }

  // 3. Specific HTTP Status Reasons
  if (status === 405) {
    return 'This action is not allowed by the server right now. Please try again or contact support.';
  }
  if (status === 403) {
    return 'Access denied. You do not have permission to perform this action.';
  }
  if (status === 404) {
    return 'The requested record could not be found.';
  }
  if (status === 409) {
    return 'This record cannot be modified or deleted because other active items depend on it.';
  }
  if (status === 400) {
    return serverMsg || 'Invalid request. Please check your input and try again.';
  }
  if (status >= 500) {
    return serverMsg || 'A server error occurred while processing your request. Please try again.';
  }

  return error.message || fallback;
};

// Response interceptor to handle 401 Unauthorized globally and inject clear failure explanations
apiClient.interceptors.response.use(
  (response) => {
    emitConnectionStatus(true);
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('college_auth_token');
      localStorage.removeItem('college_auth_user');
      if (window.location.pathname.startsWith('/superadmin') && window.location.pathname !== '/superadmin/login') {
        window.location.href = '/superadmin/login';
      } else if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }

    const errorKind = getApiErrorKind(error);
    const connError = errorKind !== 'HTTP_ERROR';
    if (connError) {
      emitConnectionStatus(false, errorKind);
    } else {
      emitConnectionStatus(true);
    }

    // Synthesize clear human-readable error reason
    const clearMessage = getApiErrorMessage(error);
    error.message = clearMessage;
    error.isConnectionError = connError;
    error.connectionKind = errorKind;

    if (error.response?.data && typeof error.response.data === 'object') {
      error.response.data.message = clearMessage;
    } else {
      error.response = {
        data: { message: clearMessage },
        status: error.response?.status || 0,
        statusText: error.response?.statusText || 'Error',
        headers: error.response?.headers || {},
        config: error.config,
      } as any;
    }

    return Promise.reject(error);
  }
);
