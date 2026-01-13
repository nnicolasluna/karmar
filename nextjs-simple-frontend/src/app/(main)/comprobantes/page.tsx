'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { comprobantesService } from '@/services/comprobantes.service';
import { workingsService } from '@/services/workings.service';
import { toast } from 'sonner';
import type { Working } from '@/types/working';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiEye, HiDownload } from 'react-icons/hi';
import { FaFileInvoice } from 'react-icons/fa';

export default function ComprobantesPage() {
    const [workings, setWorkings] = useState<Working[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFinalizadosWorkings();
    }, []);

    const loadFinalizadosWorkings = async () => {
        try {
            setLoading(true);
            // Cargar solo los workings con estado FINALIZADO desde el backend dedicado
            const data = await comprobantesService.getAll();
            setWorkings(data);
        } catch (error: any) {
            toast.error('Error al cargar comprobantes');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPdf = async (id: string, workingNumber: string) => {
        try {
            const toastId = toast.loading('Generando PDF...');
            const blob = await workingsService.getWorkingPdf(id);
            const url = window.URL.createObjectURL(blob);

            // Abrir en nueva pestaña
            window.open(url, '_blank');

            // Cleanup
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);

            toast.dismiss(toastId);
            toast.success('PDF generado exitosamente');
        } catch (error: any) {
            console.error('Error downloading PDF:', error);
            toast.error('Error al generar PDF');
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
                        Comprobantes
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Workings finalizados listos para facturación
                    </p>
                </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-4 sm:hidden">
                {workings.length === 0 ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                        No hay workings finalizados
                    </div>
                ) : (
                    workings.map((working) => (
                        <div key={working.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <FaFileInvoice className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        <span className="font-semibold text-gray-900 dark:text-white">
                                            {working.workingNumber || '-'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {working.service?.receptionDate ? formatDate(new Date(working.service.receptionDate)) : '-'}
                                    </p>
                                </div>
                                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                    FINALIZADO
                                </span>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                                    <span className="text-gray-500 dark:text-gray-400">Cliente:</span>
                                    <span className="max-w-[60%] text-right font-medium text-gray-900 dark:text-white">{working.client?.name || '-'}</span>
                                </div>
                                {working.blBooking && (
                                    <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                                        <span className="text-gray-500 dark:text-gray-400">BL:</span>
                                        <span className="text-gray-900 dark:text-white">{working.blBooking}</span>
                                    </div>
                                )}
                                {working.ship && (
                                    <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                                        <span className="text-gray-500 dark:text-gray-400">Nave:</span>
                                        <span className="text-gray-900 dark:text-white">{working.ship}</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                <div className="text-center">
                                    <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400">Compra</p>
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{formatCurrency(Number(working.purchaseTotal || 0))}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400">Venta</p>
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{formatCurrency(Number(working.saleTotal || 0))}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400">Utilidad</p>
                                    <p className={`text-xs font-bold ${Number(working.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {formatCurrency(Number(working.profitLoss || 0))}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                                <Link
                                    href={`/workings/${working.id}`}
                                    className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400"
                                    title="Ver Detalle"
                                >
                                    <HiEye className="h-5 w-5" />
                                </Link>
                                <button
                                    onClick={() => handleDownloadPdf(working.id, working.workingNumber || working.id)}
                                    className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400"
                                    title="Descargar PDF"
                                >
                                    <HiDownload className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:block">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 md:text-xs">
                                    Working
                                </th>
                                <th className="hidden px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 md:table-cell">
                                    BL/Booking
                                </th>
                                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3">
                                    Cliente
                                </th>
                                <th className="hidden px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:table-cell sm:px-4 sm:py-3">
                                    Nave
                                </th>
                                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3">
                                    Estado
                                </th>
                                <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 lg:table-cell">
                                    Compras
                                </th>
                                <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 lg:table-cell">
                                    Ventas
                                </th>
                                <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 md:table-cell">
                                    Utilidad
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                            {workings.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                        No hay workings finalizados
                                    </td>
                                </tr>
                            ) : (
                                workings.map((working) => (
                                    <tr key={working.id} className="group transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="whitespace-nowrap px-3 py-2 text-xs font-medium text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm">
                                            <div className="flex items-center gap-2">
                                                <FaFileInvoice className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                                                {working.workingNumber || '-'}
                                            </div>
                                        </td>
                                        <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-gray-600 dark:text-gray-300 sm:px-4 sm:py-2 sm:text-sm md:table-cell">
                                            {working.blBooking || '-'}
                                        </td>
                                        <td className="min-w-[120px] whitespace-normal px-3 py-2 text-xs text-gray-600 dark:text-gray-300 sm:px-4 sm:py-2 sm:text-sm">
                                            {working.client?.name || '-'}
                                        </td>
                                        <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-gray-600 dark:text-gray-300 sm:table-cell sm:px-4 sm:py-2 sm:text-sm">
                                            {working.ship || '-'}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2 text-sm sm:px-4 sm:py-2">
                                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 sm:text-xs">
                                                FINALIZADO
                                            </span>
                                        </td>
                                        <td className="hidden whitespace-nowrap px-3 py-2 text-right text-xs text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm lg:table-cell">
                                            {formatCurrency(Number(working.purchaseTotal || 0))}
                                        </td>
                                        <td className="hidden whitespace-nowrap px-3 py-2 text-right text-xs text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm lg:table-cell">
                                            {formatCurrency(Number(working.saleTotal || 0))}
                                        </td>
                                        <td className={`hidden whitespace-nowrap px-3 py-2 text-right text-xs font-semibold sm:px-4 sm:py-2 sm:text-sm md:table-cell ${Number(working.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                            {formatCurrency(Number(working.profitLoss || 0))}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2 text-center text-xs sm:px-4 sm:py-2 sm:text-sm">
                                            <div className="flex justify-center gap-1">
                                                <Link
                                                    href={`/workings/${working.id}`}
                                                    className="rounded-md p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                                    title="Ver"
                                                >
                                                    <HiEye className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDownloadPdf(working.id, working.workingNumber || working.id)}
                                                    className="rounded-md p-1 text-orange-600 transition-colors hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-900/20"
                                                    title="Descargar PDF"
                                                >
                                                    <HiDownload className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
