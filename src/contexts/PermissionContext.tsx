import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient';

interface StoredAuthUser {
  role?: string;
  roleCode?: string;
  permissions?: string[];
  [key: string]: any;
}

interface PermissionContextType {
  role: string;
  permissions: string[];
  loading: boolean;
  hasPermission: (permissionCode?: string) => boolean;
  hasAnyPermission: (permissionCodes: string[]) => boolean;
  refreshPermissions: () => Promise<void>;
}

const readStoredAuthUser = (): StoredAuthUser | null => {
  try {
    const raw = localStorage.getItem('college_auth_user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const PermissionContext = createContext<PermissionContextType>({
  role: '',
  permissions: [],
  loading: false,
  hasPermission: () => true,
  hasAnyPermission: () => true,
  refreshPermissions: async () => {},
});

export const PermissionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialUser = readStoredAuthUser();
  const [role, setRole] = useState<string>(initialUser?.role || initialUser?.roleCode || '');
  const [permissions, setPermissions] = useState<string[]>(
    Array.isArray(initialUser?.permissions) ? initialUser.permissions : []
  );
  const [loading, setLoading] = useState<boolean>(false);

  const refreshPermissions = useCallback(async () => {
    const token = localStorage.getItem('college_auth_token');
    if (!token) return;
    try {
      setLoading(true);
      const res = await apiClient.get('/auth/me');
      const profile = res.data?.data;
      if (profile) {
        const nextRole = profile.role || profile.roleCode || '';
        const nextPerms: string[] = Array.isArray(profile.permissions) ? profile.permissions : [];
        setRole(nextRole);
        setPermissions(nextPerms);

        const existing = readStoredAuthUser() || {};
        localStorage.setItem(
          'college_auth_user',
          JSON.stringify({
            ...existing,
            role: nextRole || existing.role,
            permissions: nextPerms,
          })
        );
      }
    } catch {
      // Keep stored permissions if /auth/me fails transiently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  const isSuperAdmin = role.toUpperCase() === 'SUPERADMIN';

  const hasPermission = useCallback(
    (permissionCode?: string): boolean => {
      if (!permissionCode) return true;
      if (isSuperAdmin) return true;
      // Backward compatibility if an older token payload had no permissions array
      if (permissions.length === 0 && role.toUpperCase() === 'COLLEGEADMIN') return true;
      const target = permissionCode.toUpperCase();
      return permissions.some((p) => p.toUpperCase() === target);
    },
    [isSuperAdmin, permissions, role]
  );

  const hasAnyPermission = useCallback(
    (codes: string[]): boolean => {
      if (!codes || codes.length === 0) return true;
      return codes.some((c) => hasPermission(c));
    },
    [hasPermission]
  );

  return (
    <PermissionContext.Provider
      value={{
        role,
        permissions,
        loading,
        hasPermission,
        hasAnyPermission,
        refreshPermissions,
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermissions = () => useContext(PermissionContext);
