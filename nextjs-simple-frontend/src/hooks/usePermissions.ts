import { useEffect, useState } from 'react';
import { authService } from '@/services/auth.service';

interface UserRole {
    id: string;
    name: string;
    accessPrivileges: string[];
    actions: string[];
}

interface UserWithRole {
    id: string;
    name: string;
    email: string;
    role?: UserRole;
}

export function usePermissions() {
    const [user, setUser] = useState<UserWithRole | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        try {
            const profile = await authService.getProfile();
            setUser(profile as UserWithRole);
        } catch (error) {
            console.error('Error loading user profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const hasModuleAccess = (moduleId: string): boolean => {
        if (!user?.role) return false;
        return user.role.accessPrivileges?.includes(moduleId) || false;
    };

    const hasPermission = (moduleId: string, action: string): boolean => {
        if (!user?.role) return false;

        // Check if user has access to the module first
        if (!hasModuleAccess(moduleId)) return false;

        // If action is 'view', having module access is enough
        if (action === 'view') return true;

        // Check for wildcard permission
        if (user.role.actions?.includes('*')) return true;

        // Check for specific permission
        const permissionKey = `${moduleId}:${action}`;
        return user.role.actions?.includes(permissionKey) || false;
    };

    const canCreate = (moduleId: string) => hasPermission(moduleId, 'create');
    const canUpdate = (moduleId: string) => hasPermission(moduleId, 'update');
    const canDelete = (moduleId: string) => hasPermission(moduleId, 'delete');
    const canView = (moduleId: string) => hasModuleAccess(moduleId);
    const canViewFinancial = (moduleId: string) => hasPermission(moduleId, 'view_financial');
    const canExport = (moduleId: string) => hasPermission(moduleId, 'export');

    return {
        user,
        loading,
        hasModuleAccess,
        hasPermission,
        canCreate,
        canUpdate,
        canDelete,
        canView,
        canViewFinancial,
        canExport,
    };
}
