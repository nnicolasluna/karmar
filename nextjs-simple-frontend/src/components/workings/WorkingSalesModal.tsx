'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { workingsService } from '@/services/workings.service';
import { toast } from 'sonner';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiPencil, HiTrash, HiPlus } from 'react-icons/hi';
import WorkingSaleForm from './WorkingSaleForm';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { Working, WorkingSale } from '@/types/working';

interface WorkingSalesModalProps {
    working: Working;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
}

export default function WorkingSalesModal({
    working,
    isOpen,
    onClose,
    onUpdate,
}: WorkingSalesModalProps) {
    const [sales, setSales] = useState<WorkingSale[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingSale, setEditingSale] = useState<WorkingSale | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

    useEffect(() => {
        if (isOpen) {
            loadSales();
        }
    }, [isOpen, working.id]);

    const loadSales = async () => {
        try {
            setLoading(true);
            const data = await workingsService.getSalesByWorking(working.id);
            setSales(data);
        } catch (error: any) {
            console.error('Error loading sales:', error);
            toast.error('Error al cargar las ventas');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;

        try {
            await workingsService.deleteSale(deleteConfirm.id);
            toast.success('Venta eliminada');
            loadSales();
            onUpdate();
        } catch (error: any) {
            toast.error('Error al eliminar la venta');
        }
    };

    const handleSuccess = () => {
        setEditingSale(null);
        setShowForm(false);
        loadSales();
        onUpdate();
    };

    const handleCancel = () => {
        setEditingSale(null);
        setShowForm(false);
    };

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title={`Ventas - ${working.workingNumber || working.ship}`}
                size="wide"
            >
                <div className="space-y-6">
                    {/* Lista de Ventas Existentes */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                Ventas Registradas ({sales.length})
                            </h3>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-8">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                            </div>
                        ) : sales.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-600 dark:bg-gray-700/50">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No hay ventas registradas
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                            <tr>
                                                <th className="px-4 py-3">Servicio</th>
                                                <th className="px-4 py-3">Tipo</th>
                                                <th className="px-4 py-3">Categoría</th>
                                                <th className="px-4 py-3">Fecha</th>
                                                <th className="px-4 py-3 text-right">Valor Neto</th>
                                                <th className="px-4 py-3 text-right">IVA</th>
                                                <th className="px-4 py-3 text-right">Valor Bruto</th>
                                                <th className="px-4 py-3">Estado</th>
                                                <th className="px-4 py-3 text-center">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {sales.map((sale) => (
                                                <tr
                                                    key={sale.id}
                                                    className="bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                                                >
                                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                        {sale.service?.name || 'N/A'}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                        {sale.type || 'N/A'}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                        {sale.category || 'N/A'}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                        {sale.saleOrderDate
                                                            ? formatDate(sale.saleOrderDate)
                                                            : 'N/A'}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                                                        {formatCurrency(sale.netValue)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                        {formatCurrency(sale.iva)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                                                        {formatCurrency(sale.grossValue)}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-300">
                                                            {sale.state || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingSale(sale);
                                                                    setShowForm(true);
                                                                }}
                                                                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                                                title="Editar"
                                                            >
                                                                <HiPencil className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(sale.id)}
                                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                                title="Eliminar"
                                                            >
                                                                <HiTrash className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Separador */}
                    <div className="border-t border-gray-200 dark:border-gray-700" />

                    {/* Formulario de Nueva Venta */}
                    <div>
                        <div className="mb-4">
                            {!showForm ? (
                                <button
                                    onClick={() => setShowForm(true)}
                                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                                >
                                    <HiPlus className="h-5 w-5" />
                                    <span>Nueva Venta</span>
                                </button>
                            ) : (
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {editingSale ? 'Editar Venta' : 'Nueva Venta'}
                                </h3>
                            )}
                        </div>

                        {showForm && (
                            <WorkingSaleForm
                                workingId={working.id}
                                initialData={editingSale}
                                onSuccess={handleSuccess}
                                onCancel={handleCancel}
                            />
                        )}
                    </div>
                </div>
            </Modal>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Venta"
                message="¿Está seguro de que desea eliminar esta venta? Esta acción no se puede deshacer y actualizará los totales del working."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />
        </>
    );
}
