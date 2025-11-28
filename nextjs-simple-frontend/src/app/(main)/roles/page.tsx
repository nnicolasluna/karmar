'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { HiPlus, HiPencil, HiTrash, HiShieldCheck, HiCheck, HiX, HiChevronDown, HiChevronRight } from 'react-icons/hi';
import { Modal } from '@/components/ui/Modal';
import { rolesService } from '@/services/roles.service';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface Role {
    id: string;
    name: string;
    accessPrivileges: string[];
    actions: string[];
    _count?: {
        users: number;
    };
}

interface PermissionDef {
    key: string;
    label: string;
    description?: string;
}

interface ModuleDef {
    id: string;
    label: string;
    permissions: PermissionDef[];
}

const MODULES: ModuleDef[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        permissions: [
            { key: 'view', label: 'Acceso al Dashboard', description: 'Ver el panel principal' },
            { key: 'view_financial', label: 'Ver Datos Financieros', description: 'Ver totales de ventas, compras y utilidad' },
        ]
    },
    {
        id: 'workings',
        label: 'Workings (Expedientes)',
        permissions: [
            { key: 'view', label: 'Ver Lista', description: 'Ver listado de workings' },
            { key: 'create', label: 'Crear', description: 'Crear nuevos workings' },
            { key: 'update', label: 'Editar', description: 'Modificar workings existentes' },
            { key: 'delete', label: 'Eliminar', description: 'Eliminar workings' },
            { key: 'view_financial', label: 'Ver Costos/Utilidad', description: 'Ver información financiera detallada' },
            { key: 'export', label: 'Exportar', description: 'Exportar a Excel/PDF' },
        ]
    },
    {
        id: 'users',
        label: 'Usuarios',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'roles',
        label: 'Roles y Permisos',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'clients',
        label: 'Clientes',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'providers',
        label: 'Proveedores',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'consignees',
        label: 'Consignatarios',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'containers',
        label: 'Tipos de Contenedor',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'charges',
        label: 'Cargas',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
    {
        id: 'services',
        label: 'Servicios',
        permissions: [
            { key: 'view', label: 'Ver Lista' },
            { key: 'create', label: 'Crear' },
            { key: 'update', label: 'Editar' },
            { key: 'delete', label: 'Eliminar' },
        ]
    },
];

export default function RolesPage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        accessPrivileges: [] as string[],
        actions: [] as string[],
    });

    useEffect(() => {
        loadRoles();
    }, []);

    const loadRoles = async () => {
        try {
            const data = await rolesService.getAll();
            setRoles(data);
        } catch (error) {
            console.error('Error al cargar roles:', error);
            toast.error('Error al cargar roles');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (role?: Role) => {
        if (role) {
            setEditingRole(role);
            setFormData({
                name: role.name,
                accessPrivileges: role.accessPrivileges || [],
                actions: role.actions || [],
            });
        } else {
            setEditingRole(null);
            setFormData({
                name: '',
                accessPrivileges: [],
                actions: [],
            });
        }
        setModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;

        try {
            await rolesService.delete(deleteConfirm.id);
            toast.success('Rol eliminado correctamente');
            setDeleteConfirm({ isOpen: false, id: null });
            loadRoles();
        } catch (error: any) {
            console.error('Error al eliminar:', error);
            toast.error(error.response?.data?.message || 'Error al eliminar rol');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingRole) {
                await rolesService.update(editingRole.id, formData);
                toast.success('Rol actualizado');
            } else {
                await rolesService.create(formData);
                toast.success('Rol creado');
            }
            setModalOpen(false);
            loadRoles();
        } catch (error: any) {
            console.error('Error al guardar:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Error al guardar rol';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al guardar rol');
        }
    };

    const togglePermission = (moduleId: string, permissionKey: string) => {
        // Special handling for 'view' action which maps to accessPrivileges
        if (permissionKey === 'view') {
            setFormData(prev => ({
                ...prev,
                accessPrivileges: prev.accessPrivileges.includes(moduleId)
                    ? prev.accessPrivileges.filter(p => p !== moduleId)
                    : [...prev.accessPrivileges, moduleId]
            }));
            return;
        }

        // Other actions map to actions array with module:action format
        const fullAction = `${moduleId}:${permissionKey}`;
        setFormData(prev => ({
            ...prev,
            actions: prev.actions.includes(fullAction)
                ? prev.actions.filter(a => a !== fullAction)
                : [...prev.actions, fullAction]
        }));
    };

    const hasPermission = (moduleId: string, permissionKey: string) => {
        if (permissionKey === 'view') {
            return formData.accessPrivileges.includes(moduleId);
        }
        return formData.actions.includes(`${moduleId}:${permissionKey}`) || formData.actions.includes('*');
    };

    const toggleAllModulePermissions = (moduleId: string, enable: boolean) => {
        const module = MODULES.find(m => m.id === moduleId);
        if (!module) return;

        setFormData(prev => {
            let newPrivileges = [...prev.accessPrivileges];
            let newActions = [...prev.actions];

            if (enable) {
                // Add view
                if (!newPrivileges.includes(moduleId)) newPrivileges.push(moduleId);
                // Add other actions
                module.permissions.forEach(p => {
                    if (p.key !== 'view') {
                        const key = `${moduleId}:${p.key}`;
                        if (!newActions.includes(key)) newActions.push(key);
                    }
                });
            } else {
                // Remove view
                newPrivileges = newPrivileges.filter(p => p !== moduleId);
                // Remove other actions
                module.permissions.forEach(p => {
                    if (p.key !== 'view') {
                        const key = `${moduleId}:${p.key}`;
                        newActions = newActions.filter(a => a !== key);
                    }
                });
            }

            return {
                ...prev,
                accessPrivileges: newPrivileges,
                actions: newActions
            };
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
                    Roles y Permisos
                </h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                    <HiPlus className="h-5 w-5" />
                    <span>Nuevo Rol</span>
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {roles.length === 0 && !loading && (
                    <div className="col-span-full flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
                        <HiShieldCheck className="mb-4 h-12 w-12 text-gray-400" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">No hay roles definidos</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Comienza creando un nuevo rol para asignar permisos.</p>
                    </div>
                )}
                {roles.map((role) => (
                    <div key={role.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="mb-4 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {role.name}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {role._count?.users || 0} usuarios asignados
                                </p>
                            </div>
                            <div className="flex gap-1">
                                <button
                                    onClick={() => handleOpenModal(role)}
                                    className="rounded p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                    title="Editar"
                                >
                                    <HiPencil className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={() => handleDelete(role.id)}
                                    className="rounded p-1 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                                    title="Eliminar"
                                >
                                    <HiTrash className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <h4 className="mb-1 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                    Módulos Habilitados
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                    {role.accessPrivileges.length > 0 ? (
                                        role.accessPrivileges.map(priv => (
                                            <span key={priv} className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                                                {MODULES.find(m => m.id === priv)?.label || priv}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-xs text-gray-400">Ninguno</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingRole ? 'Editar Rol' : 'Nuevo Rol'}
                size="4xl"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Nombre del Rol *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="mb-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Configuración de Permisos
                        </label>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {MODULES.map((module) => (
                                <div key={module.id} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h3 className="font-medium text-gray-900 dark:text-white">
                                            {module.label}
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const allEnabled = module.permissions.every(p => hasPermission(module.id, p.key));
                                                toggleAllModulePermissions(module.id, !allEnabled);
                                            }}
                                            className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400"
                                        >
                                            {module.permissions.every(p => hasPermission(module.id, p.key)) ? 'Desmarcar todo' : 'Marcar todo'}
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {module.permissions.map((permission) => (
                                            <label key={permission.key} className="flex items-start gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={hasPermission(module.id, permission.key)}
                                                    onChange={() => togglePermission(module.id, permission.key)}
                                                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                                                />
                                                <div>
                                                    <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        {permission.label}
                                                    </span>
                                                    {permission.description && (
                                                        <span className="block text-xs text-gray-500 dark:text-gray-400">
                                                            {permission.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            {editingRole ? 'Actualizar' : 'Crear'}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Rol"
                message="¿Está seguro de eliminar este rol? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />
        </div>
    );
}
