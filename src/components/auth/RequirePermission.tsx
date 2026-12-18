import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { usePermissions } from '../../contexts/PermissionContext';

interface RequirePermissionProps {
  permission?: string;
  anyOf?: string[];
  children: React.ReactNode;
}

export const RequirePermission: React.FC<RequirePermissionProps> = ({
  permission,
  anyOf,
  children,
}) => {
  const { hasPermission, hasAnyPermission } = usePermissions();

  const allowed = permission
    ? hasPermission(permission)
    : anyOf
    ? hasAnyPermission(anyOf)
    : true;

  if (!allowed) {
    return (
      <div className="py-16 px-6 max-w-lg mx-auto text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Access Restricted
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Your role does not have the required permission (
          <span className="font-mono font-semibold">
            {permission || anyOf?.join(', ')}
          </span>
          ) to access this module. Contact your Platform SuperAdmin to update role rights.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
