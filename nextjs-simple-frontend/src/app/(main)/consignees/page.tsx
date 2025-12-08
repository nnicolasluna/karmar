'use client';

import { useState, useEffect } from 'react';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import { Modal } from '@/components/ui/Modal';
import { consigneesService, type Consignee } from '@/services/consignees.service';
import { usePermissions } from '@/hooks/usePermissions';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ConsigneesPage() {
    const { canCreate, canUpdate, canDelete } = usePermissions();
    const [items, setItems] = useState<Consignee[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Consignee | null>(null);
    const [viewingItem, setViewingItem] = useState<Consignee | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
        email: '',
        contact: '',
        notes: '',
        companyName: '',
        village: '',
        city: '',
        saleType: '',
        turn: '',
        economicActivity: '',
        nitRuc: '',
    });

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = async () => {
        try {
            const data = await consigneesService.getAll();
            setItems(data);
        } catch (error) {
            console.error('Error loading consignees:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Filter out empty strings to avoid validation errors
            const cleanData: Partial<Omit<Consignee, 'id'>> = {};
            Object.entries(formData).forEach(([key, value]) => {
                if (value !== '') {
                    cleanData[key as keyof Omit<Consignee, 'id'>] = value;
                }
            });

            if (editingItem) {
                await consigneesService.update(editingItem.id, cleanData);
            } else {
                await consigneesService.create(cleanData as Omit<Consignee, 'id'>);
            }
            loadItems();
            closeModal();
        } catch (error) {
            console.error('Error saving consignee:', error);
            alert('Error al guardar: ' + (error as any)?.response?.data?.message || 'Error desconocido');
        }
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;
        try {
            await consigneesService.delete(deleteConfirm.id);
            loadItems();
            setDeleteConfirm({ isOpen: false, id: null });
        } catch (error) {
            console.error('Error deleting consignee:', error);
        }
    };

    const openModal = (item?: Consignee) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                address: item.address || '',
                phone: item.phone || '',
                email: item.email || '',
                contact: item.contact || '',
                notes: item.notes || '',
                companyName: item.companyName || '',
                village: item.village || '',
                city: item.city || '',
                saleType: item.saleType || '',
                turn: item.turn || '',
                economicActivity: item.economicActivity || '',
                nitRuc: item.nitRuc || '',
            });
        } else {
            setEditingItem(null);
            setEditingItem(null);
            setFormData({
                name: '',
                address: '',
                phone: '',
                email: '',
                contact: '',
                notes: '',
                companyName: '',
                village: '',
                city: '',
                saleType: '',
                turn: '',
                economicActivity: '',
                nitRuc: ''
            });
        }
        setModalOpen(true);
    };

    const openViewModal = (item: Consignee) => {
        setViewingItem(item);
        setViewModalOpen(true);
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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">Consignatarios</h1>
                {canCreate('consignees') && (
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
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">Nombre</th>
                                <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 md:table-cell">Contacto</th>
                                <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">Teléfono</th>
                                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filtered.map((item) => (
                                <tr
                                    key={item.id}
                                    onClick={() => openViewModal(item)}
                                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                                >
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{item.name}</td>
                                    <td className="hidden px-4 py-3 text-sm text-gray-600 dark:text-gray-400 md:table-cell">{item.contact || '-'}</td>
                                    <td className="hidden px-4 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">{item.phone || '-'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            {canUpdate('consignees') && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openModal(item);
                                                    }}
                                                    className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    title="Editar"
                                                >
                                                    <HiPencil className="h-5 w-5" />
                                                </button>
                                            )}
                                            {canDelete('consignees') && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(item.id);
                                                    }}
                                                    className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    title="Eliminar"
                                                >
                                                    <HiTrash className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-sm text-gray-500">No se encontraron registros</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={modalOpen} onClose={closeModal} title={editingItem ? 'Editar' : 'Nuevo'} size="4xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                         <div className="col-span-1 md:col-span-2 lg:col-span-1">
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre *</label>
                            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Razón Social</label>
                            <input type="text" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">NIT/RUC</label>
                            <input type="text" value={formData.nitRuc} onChange={(e) => setFormData({ ...formData, nitRuc: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                        <div>
                             <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Contacto</label>
                            <input type="text" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>

                         <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                         <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono</label>
                            <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de Venta</label>
                            <input type="text" value={formData.saleType} onChange={(e) => setFormData({ ...formData, saleType: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Ciudad</label>
                            <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Pueblo/Localidad</label>
                            <input type="text" value={formData.village} onChange={(e) => setFormData({ ...formData, village: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                         <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Giro</label>
                            <input type="text" value={formData.turn} onChange={(e) => setFormData({ ...formData, turn: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>

                         <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Actividad Económica</label>
                            <input type="text" value={formData.economicActivity} onChange={(e) => setFormData({ ...formData, economicActivity: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Dirección</label>
                        <textarea value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                    </div>

                    <div>
                         <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Notas</label>
                        <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
                        <button type="button" onClick={closeModal} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Cancelar</button>
                        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">{editingItem ? 'Actualizar' : 'Crear'}</button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Consignatario"
                message="¿Está seguro de eliminar este consignatario? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />

            {/* View Modal */}
            <Modal isOpen={viewModalOpen} onClose={() => setViewModalOpen(false)} title="Detalles del Consignatario" size="2xl">
                {viewingItem && (
                    <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">NIT/RUC</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.nitRuc || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Razón Social</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.companyName || '-'}</p>
                            </div>
                             <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Contacto</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.contact || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.email || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Teléfono</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.phone || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Venta</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.saleType || '-'}</p>
                            </div>
                             <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Giro</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.turn || '-'}</p>
                            </div>
                            <div className="md:col-span-2 space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actividad Económica</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.economicActivity || '-'}</p>
                            </div>
                             <div className="md:col-span-2 space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Dirección</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.address || '-'}</p>
                            </div>
                             <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ciudad</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.city || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pueblo/Localidad</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.village || '-'}</p>
                            </div>
                             <div className="md:col-span-2 space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Notas</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingItem.notes || '-'}</p>
                            </div>
                        </div>
                         <div className="mt-8 flex justify-end">
                            <button
                                onClick={() => setViewModalOpen(false)}
                                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                            >
                                Cerrar
                            </button>
                        </div>
                    </>
                )}
            </Modal>
        </div>
    );
}
