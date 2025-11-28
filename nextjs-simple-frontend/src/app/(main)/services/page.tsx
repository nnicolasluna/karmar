'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import { Modal } from '@/components/ui/Modal';
import { servicesService } from '@/services/services.service';
import type { Service } from '@/types/service';
import { usePermissions } from '@/hooks/usePermissions';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ServicesPage() {
    const { canCreate, canUpdate, canDelete } = usePermissions();
    const [items, setItems] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Service | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = async () => {
        try {
            const data = await servicesService.getAll();
            setItems(data);
        } catch (error) {
            console.error('Error:', error);
            toast.error('Error al cargar servicios');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingItem) {
                await servicesService.update(editingItem.id, formData);
                toast.success('Servicio actualizado');
            } else {
                await servicesService.create(formData);
                toast.success('Servicio creado');
            }
            loadItems();
            closeModal();
        } catch (error: any) {
            console.error('Error response:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Error al guardar servicio';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al guardar servicio');
        }
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;
        try {
            await servicesService.delete(deleteConfirm.id);
            loadItems();
            toast.success('Servicio eliminado');
            setDeleteConfirm({ isOpen: false, id: null });
        } catch (error) {
            console.error('Error:', error);
            toast.error('Error al eliminar servicio');
        }
    };

    const openModal = (item?: Service) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                description: item.description || '',
            });
        } else {
            setEditingItem(null);
            setFormData({ name: '', description: '' });
        }
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingItem(null);
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    const filtered = items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">Servicios</h1>
                {canCreate('services') && (
                    <button onClick={() => openModal()} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                        <HiPlus className="h-5 w-5" />
                        <span>Nuevo</span>
                    </button>
                )}
            </div>

            <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-700 dark:text-gray-300">Nombre</th>
                                <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase text-gray-700 dark:text-gray-300 md:table-cell">Descripción</th>
                                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-700 dark:text-gray-300">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filtered.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{item.name}</td>
                                    <td className="hidden px-4 py-3 text-sm text-gray-600 dark:text-gray-400 md:table-cell">{item.description || '-'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            {canUpdate('services') && (
                                                <button onClick={() => openModal(item)} className="rounded p-1 text-blue-600 hover:bg-blue-50" title="Editar">
                                                    <HiPencil className="h-5 w-5" />
                                                </button>
                                            )}
                                            {canDelete('services') && (
                                                <button onClick={() => handleDelete(item.id)} className="rounded p-1 text-red-600 hover:bg-red-50" title="Eliminar">
                                                    <HiTrash className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="py-8 text-center text-sm text-gray-500">No hay registros</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={modalOpen} onClose={closeModal} title={editingItem ? 'Editar Servicio' : 'Nuevo Servicio'}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre *</label>
                        <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción</label>
                        <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={closeModal} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300">Cancelar</button>
                        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">{editingItem ? 'Actualizar' : 'Crear'}</button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Servicio"
                message="¿Está seguro de eliminar este servicio? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />
        </div>
    );
}
