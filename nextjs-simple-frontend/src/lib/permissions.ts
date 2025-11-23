import type { User } from '@/types/auth';

export const permissions = {
    hasView(user: User | null, view: string): boolean {
        if (!user || !user.role) return false;
        const privileges = user.role.accessPrivileges || [];
        return privileges.includes(view);
    },

    hasAction(user: User | null, action: string): boolean {
        if (!user || !user.role) return false;
        const actions = user.role.actions || [];
        return actions.includes('*') || actions.includes(action);
    },

    // Working permissions
    canCreateWorking(user: User | null): boolean {
        return this.hasAction(user, 'create_working');
    },

    canEditWorking(user: User | null): boolean {
        return this.hasAction(user, 'edit_working');
    },

    canDeleteWorking(user: User | null): boolean {
        return this.hasAction(user, 'delete_working');
    },

    canViewWorking(user: User | null): boolean {
        return this.hasAction(user, 'view_working');
    },

    // Purchase permissions
    canCreatePurchase(user: User | null): boolean {
        return this.hasAction(user, 'create_purchase');
    },

    canEditPurchase(user: User | null): boolean {
        return this.hasAction(user, 'edit_purchase');
    },

    canDeletePurchase(user: User | null): boolean {
        return this.hasAction(user, 'delete_purchase');
    },

    // Sale permissions
    canCreateSale(user: User | null): boolean {
        return this.hasAction(user, 'create_sale');
    },

    canEditSale(user: User | null): boolean {
        return this.hasAction(user, 'edit_sale');
    },

    canDeleteSale(user: User | null): boolean {
        return this.hasAction(user, 'delete_sale');
    },

    // Client permissions
    canCreateClient(user: User | null): boolean {
        return this.hasAction(user, 'create_client');
    },

    canEditClient(user: User | null): boolean {
        return this.hasAction(user, 'edit_client');
    },

    // Admin permissions
    isAdmin(user: User | null): boolean {
        return user?.role?.name === 'Administrador';
    },

    // Financial permissions
    canViewFinancialData(user: User | null): boolean {
        return this.hasAction(user, 'view_financial_data');
    },

    canExportData(user: User | null): boolean {
        return this.hasAction(user, 'export_data');
    },
};
