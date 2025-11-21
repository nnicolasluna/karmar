'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { workingsService } from '@/services/workings.service';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import { permissions } from '@/lib/permissions';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';
import type { Working } from '@/types/working';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiPlus, HiEye, HiPencil, HiTrash } from 'react-icons/hi';

export default function WorkingsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [workings, setWorkings] = useState<Working[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWorkings();
    }, []);

    const loadWorkings = async () => {
        try {
            const data = await workingsService.getAll();
            setWorkings(data);
        } catch (error: any) {
            toast.error('Error al cargar workings');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar este working?')) return;

        try {
            await workingsService.delete(id);
            toast.success('Working eliminado exitosamente');
            loadWorkings();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Error al eliminar');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
                        Workings
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Gestión de operaciones logísticas
                    </p>
                </div>

                <PermissionGuard action="create_working">
                    <Link
                        href="/workings/new"
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                        <HiPlus className="h-5 w-5" />
                        <span>Nuevo Working</span>
                    </Link>
                </PermissionGuard>
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    # Working
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 md:table-cell">
                                    BL/Booking
                                </th>
                                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Cliente
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 sm:table-cell">
                                    Nave
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                    Servicio
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 xl:table-cell">
                                    Contenedor
                                </th>
                                <th className="hidden px-3 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 xl:table-cell">
                                    Cant.
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 xl:table-cell">
                                    Cargo
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                    F. Recepción
                                </th>
                                <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 2xl:table-cell">
                                    Compras
                                </th>
                                <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 2xl:table-cell">
                                    Ventas
                                </th>
                                <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                    Utilidad
                                </th>
                                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {workings.map((working) => (
                                <tr key={working.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-3 py-3 text-sm font-medium text-gray-900 dark:text-white">
                                        {working.workingNumber || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 md:table-cell">
                                        {working.blBooking || '-'}
                                    </td>
                                    <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-400">
                                        {working.client?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 sm:table-cell">
                                        {working.ship || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">
                                        {working.service?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.containerType?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-center text-sm text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.quantity || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.charge?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">
                                        {working.receptionDate
                                            ? formatDate(working.receptionDate)
                                            : '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-right text-sm text-gray-900 dark:text-white 2xl:table-cell">
                                        {formatCurrency(Number(working.purchaseTotal || 0))}
                                    </td>
                                    <td className="hidden px-3 py-3 text-right text-sm text-gray-900 dark:text-white 2xl:table-cell">
                                        {formatCurrency(Number(working.saleTotal || 0))}
                                    </td>
                                    <td
                                        className={`hidden px-3 py-3 text-right text-sm font-semibold lg:table-cell ${Number(working.profitLoss || 0) >= 0
                                            ? 'text-green-600 dark:text-green-400'
                                            : 'text-red-600 dark:text-red-400'
                                            }`}
                                    >
                                        {formatCurrency(Number(working.profitLoss || 0))}
                                    </td>
                                    <td className="px-3 py-3 text-center text-sm">
                                        <div className="flex justify-center gap-1">
                                            <Link
                                                href={`/workings/${working.id}`}
                                                className="rounded p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                title="Ver"
                                            >
                                                <HiEye className="h-5 w-5" />
                                            </Link>

                                            <PermissionGuard action="edit_working">
                                                <Link
                                                    href={`/workings/${working.id}/edit`}
                                                    className="rounded p-1 text-yellow-600 transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                                                    title="Editar"
                                                >
                                                    <HiPencil className="h-5 w-5" />
                                                </Link>
                                            </PermissionGuard>

                                            <PermissionGuard action="delete_working">
                                                <button
                                                    onClick={() => handleDelete(working.id)}
                                                    className="rounded p-1 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    title="Eliminar"
                                                >
                                                    <HiTrash className="h-5 w-5" />
                                                </button>
                                            </PermissionGuard>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {workings.length === 0 && (
                        <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                            No hay workings registrados
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
