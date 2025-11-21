'use client';

import React from 'react';
import { useAuthStore } from '@/store/auth-store';
import { permissions } from '@/lib/permissions';

interface PermissionGuardProps {
    view?: string;
    action?: string;
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function PermissionGuard({
    view,
    action,
    fallback = null,
    children,
}: PermissionGuardProps) {
    const { user } = useAuthStore();

    const hasAccess = () => {
        if (!user) return false;
        if (view && !permissions.hasView(user, view)) return false;
        if (action && !permissions.hasAction(user, action)) return false;
        return true;
    };

    return hasAccess() ? <>{children}</> : <>{fallback}</>;
}
