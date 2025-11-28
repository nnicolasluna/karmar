'use client';

import { useState } from 'react';
import { HiX, HiPlus, HiPencil, HiTrash } from 'react-icons/hi';
import { formatCurrency, formatDate } from '@/lib/utils';
import WorkingPurchaseForm from './WorkingPurchaseForm';
import WorkingSaleForm from './WorkingSaleForm';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface WorkingTransactionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'purchases' | 'sales';
    workingId: string;
    items: any[];
    onUpdate: () => void;
}

export default function WorkingTransactionsModal({
    isOpen,
    onClose,
    type,
    workingId,
    items,
    onUpdate,
}: WorkingTransactionsModalProps) {
    const [isCreating, setIsCreating] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

    if (!isOpen) return null;

    const title = type === 'purchases' ? 'Compras del Working' : 'Ventas del Working';
    const total = items.reduce((sum, item) => sum + Number(item.grossValue || 0), 0);

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;

        try {
            const endpoint = type === 'purchases' ? 'purchases' : 'sales';
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/workings/${endpoint}/${deleteConfirm.id}`,
                {
                    method: 'DELETE',
                }
            );

            if (!response.ok) throw new Error('Error al eliminar');

            toast.success('Registro eliminado');
            setDeleteConfirm({ isOpen: false, id: null });
            onUpdate();
        } catch (error) {
            console.error(error);
            toast.error('Error al eliminar el registro');
        }
    };

    const handleFormSuccess = () => {
        setIsCreating(false);
        setEditingItem(null);
        onUpdate();
    };

    return (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
            <div className="flex min-h-screen items-center justify-center p-4">
                {/* Backdrop */}
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Modal Content */}
                <div className="relative w-full max-w-4xl rounded-xl bg-white shadow-2xl dark:bg-gray-800">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {title}
                        </h2>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                        >
                            <HiX className="h-6 w-6" />
                        </button>
                    </div>

                <div className="p-6">
                    {isCreating || editingItem ? (
                        <div>
                            <h3 className="mb-4 text-lg font-medium text-gray-900 dark:text-white">
                                {editingItem ? 'Editar Registro' : 'Nuevo Registro'}
                            </h3>
                            {type === 'purchases' ? (
                                <WorkingPurchaseForm
                                    workingId={workingId}
                                    initialData={editingItem}
                                    onSuccess={handleFormSuccess}
                                    onCancel={() => {
                                        setIsCreating(false);
                                        setEditingItem(null);
                                    }}
                                />
                            ) : (
                                <WorkingSaleForm
                                    workingId={workingId}
                                    initialData={editingItem}
                                    onSuccess={handleFormSuccess}
                                    onCancel={() => {
                                        setIsCreating(false);
                                        setEditingItem(null);
                                    }}
                                />
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="mb-4 flex justify-between">
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Total: {formatCurrency(total)}
                                </div>
                                <button
                                    onClick={() => setIsCreating(true)}
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <HiPlus className="h-5 w-5" />
                                    Agregar {type === 'purchases' ? 'Compra' : 'Venta'}
                                </button>
                            </div>

                            <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Fecha
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                {type === 'purchases' ? 'Producto / Proveedor' : 'Servicio / Cliente'}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Notas
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Valor Neto
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                IVA
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Total
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                    No hay registros
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                                        {item.purchaseOrderDate
                                                            ? formatDate(item.purchaseOrderDate)
                                                            : item.saleOrderDate
                                                                ? formatDate(item.saleOrderDate)
                                                                : '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                                        {type === 'purchases' ? (
                                                            <div>
                                                                <div className="font-medium">{item.product?.name || '-'}</div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                    {item.product?.provider?.name || '-'}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <div className="font-medium">{item.service?.name || '-'}</div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                    {item.client?.name || '-'}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                                                        {item.notes || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">
                                                        {formatCurrency(Number(item.netValue))}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">
                                                        {formatCurrency(Number(item.iva))}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-900 dark:text-white">
                                                        {formatCurrency(Number(item.grossValue))}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <div className="flex justify-center gap-2">
                                                            <button
                                                                onClick={() => setEditingItem(item)}
                                                                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                                            >
                                                                <HiPencil className="h-5 w-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteConfirm({ isOpen: true, id: item.id })}
                                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                            >
                                                                <HiTrash className="h-5 w-5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>
            </div>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Registro"
                message="¿Estás seguro de eliminar este registro? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />
        </div>
    );
}
