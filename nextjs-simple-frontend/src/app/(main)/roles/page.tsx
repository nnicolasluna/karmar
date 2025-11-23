'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { HiPlus, HiPencil, HiTrash, HiShieldCheck } from 'react-icons/hi';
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

    // Available permissions (mocked for now, could be dynamic)
    const availablePrivileges = [
        'dashboard', 'users', 'roles', 'clients', 'providers',
        'workings', 'consignees', 'containers', 'charges'
    ];

    const availableActions = ['create', 'read', 'update', 'delete', '*'];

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

    const togglePrivilege = (privilege: string) => {
        setFormData(prev => ({
            ...prev,
            accessPrivileges: prev.accessPrivileges.includes(privilege)
                ? prev.accessPrivileges.filter(p => p !== privilege)
                : [...prev.accessPrivileges, privilege]
        }));
    };

    const toggleAction = (action: string) => {
        setFormData(prev => ({
            ...prev,
            actions: prev.actions.includes(action)
                ? prev.actions.filter(a => a !== action)
                : [...prev.actions, action]
        }));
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
                                    Vistas Permitidas
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                    {role.accessPrivileges.length > 0 ? (
                                        role.accessPrivileges.map(priv => (
                                            <span key={priv} className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                                                {priv}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-xs text-gray-400">Ninguna</span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-1 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                    Acciones
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                    {role.actions.length > 0 ? (
                                        role.actions.map(action => (
                                            <span key={action} className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                                                {action}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-xs text-gray-400">Ninguna</span>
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
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Permisos de Acceso (Vistas)
                        </label>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {availablePrivileges.map(priv => (
                                <label key={priv} className="flex items-center gap-2 rounded border border-gray-200 p-2 dark:border-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={formData.accessPrivileges.includes(priv)}
                                        onChange={() => togglePrivilege(priv)}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">{priv}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Acciones Permitidas
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {availableActions.map(action => (
                                <label key={action} className="flex items-center gap-2 rounded border border-gray-200 p-2 dark:border-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={formData.actions.includes(action)}
                                        onChange={() => toggleAction(action)}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                        {action === '*' ? 'Todas (*)' : action}
                                    </span>
                                </label>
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
