'use client';

import { useState, useEffect } from 'react';
import { HiPlus, HiPencil, HiTrash, HiSearch, HiCube } from 'react-icons/hi';
import { Modal } from '@/components/ui/Modal';
import ProviderProductsModal from '@/components/providers/ProviderProductsModal';
import { providersService, type Provider } from '@/services/providers.service';
import { toast } from 'sonner';
import { usePermissions } from '@/hooks/usePermissions';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ProvidersPage() {
    const { canCreate, canUpdate, canDelete } = usePermissions();
    const [providers, setProviders] = useState<Provider[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [productsModalOpen, setProductsModalOpen] = useState(false);
    const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
    const [viewingProvider, setViewingProvider] = useState<Provider | null>(null);
    const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
    const [formData, setFormData] = useState({
        name: '',
        nitRuc: '',
        contact: '',
        address: '',
        companyName: '',
        village: '',
        city: '',
        saleType: '',
        email: '',
        phone: '',
        turn: '',
        economicActivity: '',
    });

    useEffect(() => {
        loadProviders();
    }, []);

    const loadProviders = async () => {
        try {
            const data = await providersService.getAll();
            setProviders(data);
        } catch (error) {
            console.error('Error loading providers:', error);
            toast.error('Error al cargar proveedores');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingProvider) {
                await providersService.update(editingProvider.id, formData);
                toast.success('Proveedor actualizado');
            } else {
                await providersService.create(formData);
                toast.success('Proveedor creado');
            }
            loadProviders();
            closeModal();
        } catch (error: any) {
            console.error('Error saving provider:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Error al guardar proveedor';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al guardar proveedor');
        }
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;

        try {
            await providersService.delete(deleteConfirm.id);
            loadProviders();
            toast.success('Proveedor eliminado');
            setDeleteConfirm({ isOpen: false, id: null });
        } catch (error) {
            console.error('Error deleting provider:', error);
            toast.error('Error al eliminar proveedor');
        }
    };

    const openModal = (provider?: Provider) => {
        if (provider) {
            setEditingProvider(provider);
            setFormData({
                name: provider.name,
                nitRuc: provider.nitRuc || '',
                contact: provider.contact || '',
                address: provider.address || '',
                companyName: provider.companyName || '',
                village: provider.village || '',
                city: provider.city || '',
                saleType: provider.saleType || '',
                email: provider.email || '',
                phone: provider.phone || '',
                turn: provider.turn || '',
                economicActivity: provider.economicActivity || '',
            });
        } else {
            setEditingProvider(null);
            setFormData({
                name: '',
                nitRuc: '',
                contact: '',
                address: '',
                companyName: '',
                village: '',
                city: '',
                saleType: '',
                email: '',
                phone: '',
                turn: '',
                economicActivity: ''
            });
        }
        setModalOpen(true);
    };

    const openViewModal = (provider: Provider) => {
        setViewingProvider(provider);
        setViewModalOpen(true);
    };

    const openProductsModal = (provider: Provider) => {
        setSelectedProvider(provider);
        setProductsModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingProvider(null);
        setFormData({
            name: '',
            nitRuc: '',
            contact: '',
            address: '',
            companyName: '',
            village: '',
            city: '',
            saleType: '',
            email: '',
            phone: '',
            turn: '',
            economicActivity: ''
        });
    };

    const filteredProviders = providers.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nitRuc?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
                    Proveedores
                </h1>
                {canCreate('providers') && (
                    <button
                        onClick={() => openModal()}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                        <HiPlus className="h-5 w-5" />
                        <span>Nuevo Proveedor</span>
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Buscar proveedor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Nombre
                                </th>
                                <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 md:table-cell">
                                    NIT/RUC
                                </th>
                                <th className="hidden px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                    Contacto
                                </th>
                                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredProviders.map((provider) => (
                                <tr
                                    key={provider.id}
                                    onClick={() => openViewModal(provider)}
                                    className="cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                                >
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                                        {provider.name}
                                    </td>
                                    <td className="hidden px-4 py-3 text-sm text-gray-600 dark:text-gray-400 md:table-cell">
                                        {provider.nitRuc || '-'}
                                    </td>
                                    <td className="hidden px-4 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">
                                        {provider.contact || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openProductsModal(provider);
                                                }}
                                                className="rounded p-1 text-purple-600 transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20"
                                                title="Productos"
                                            >
                                                <HiCube className="h-5 w-5" />
                                            </button>
                                            {canUpdate('providers') && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openModal(provider);
                                                    }}
                                                    className="rounded p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    title="Editar"
                                                >
                                                    <HiPencil className="h-5 w-5" />
                                                </button>
                                            )}
                                            {canDelete('providers') && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(provider.id);
                                                    }}
                                                    className="rounded p-1 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    title="Eliminar"
                                                >
                                                    <HiTrash className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredProviders.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                        No se encontraron proveedores
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={closeModal}
                title={editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                size="4xl"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <div className="col-span-1 md:col-span-2 lg:col-span-1">
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Nombre *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Razón Social
                            </label>
                            <input
                                type="text"
                                value={formData.companyName}
                                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                NIT/RUC
                            </label>
                            <input
                                type="text"
                                value={formData.nitRuc}
                                onChange={(e) => setFormData({ ...formData, nitRuc: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Contacto
                            </label>
                            <input
                                type="text"
                                value={formData.contact}
                                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Email
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Teléfono
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Ciudad
                            </label>
                            <input
                                type="text"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Pueblo/Localidad
                            </label>
                            <input
                                type="text"
                                value={formData.village}
                                onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Tipo de Venta
                            </label>
                            <input
                                type="text"
                                value={formData.saleType}
                                onChange={(e) => setFormData({ ...formData, saleType: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Giro
                            </label>
                            <input
                                type="text"
                                value={formData.turn}
                                onChange={(e) => setFormData({ ...formData, turn: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>

                        <div className="md:col-span-2">
                             <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Actividad Económica
                            </label>
                            <input
                                type="text"
                                value={formData.economicActivity}
                                onChange={(e) => setFormData({ ...formData, economicActivity: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Dirección
                        </label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            rows={3}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            {editingProvider ? 'Actualizar' : 'Crear'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Products Modal */}
            {selectedProvider && (
                <ProviderProductsModal
                    isOpen={productsModalOpen}
                    onClose={() => setProductsModalOpen(false)}
                    providerId={selectedProvider.id}
                    providerName={selectedProvider.name}
                />
            )}

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Proveedor"
                message="¿Está seguro de eliminar este proveedor? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />

            {/* View Modal */}
            <Modal
                isOpen={viewModalOpen}
                onClose={() => setViewModalOpen(false)}
                title="Detalles del Proveedor"
                size="2xl"
            >
                {viewingProvider && (
                    <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                             <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">NIT/RUC</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.nitRuc || '-'}</p>
                            </div>
                             <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Razón Social</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.companyName || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Contacto</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.contact || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.email || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Teléfono</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.phone || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Venta</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.saleType || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Giro</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.turn || '-'}</p>
                            </div>
                            <div className="md:col-span-2 space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actividad Económica</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.economicActivity || '-'}</p>
                            </div>
                            <div className="md:col-span-2 space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Dirección</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.address || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ciudad</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.city || '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pueblo/Localidad</p>
                                <p className="text-base font-medium text-gray-900 dark:text-white">{viewingProvider.village || '-'}</p>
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
