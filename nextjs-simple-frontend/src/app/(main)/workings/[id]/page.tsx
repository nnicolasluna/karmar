'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { workingsService } from '@/services/workings.service';
import { toast } from 'sonner';
import type { Working } from '@/types/working';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiArrowLeft, HiPencil } from 'react-icons/hi';

import WorkingTransactionsModal from '@/components/workings/WorkingTransactionsModal';

export default function WorkingDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [working, setWorking] = useState<Working | null>(null);
    const [loading, setLoading] = useState(true);
    const [showPurchasesModal, setShowPurchasesModal] = useState(false);
    const [showSalesModal, setShowSalesModal] = useState(false);

    useEffect(() => {
        loadWorking();
    }, [id]);

    const loadWorking = async () => {
        try {
            const data = await workingsService.getById(id);
            setWorking(data);
        } catch (error: any) {
            toast.error('Error al cargar el working');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    if (!working) {
        return (
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <HiArrowLeft className="h-5 w-5" />
                        <span>Volver</span>
                    </button>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
                    <p className="text-gray-500 dark:text-gray-400">Working no encontrado</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <HiArrowLeft className="h-5 w-5" />
                        <span>Volver</span>
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
                        Detalle del Working
                    </h1>
                </div>
                <Link
                    href={`/workings/${id}/edit`}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                    <HiPencil className="h-5 w-5" />
                    <span>Editar</span>
                </Link>
            </div>

            <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                {/* Información Básica */}
                <div>
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                        Información Básica
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Número de Working</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.workingNumber || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Estado</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.state || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Nave</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.ship || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Turno</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.turn || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">BL/Booking</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.blBooking || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Cliente</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.client?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Consignatario</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.consignee?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Destino</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.destiny || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Servicio</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Contenedor</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.containerType?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Cantidad</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.quantity || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Peso</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.weight ? `${working.service.weight} kg` : '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Cargo</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.charge?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Almacenamiento</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">{working.service?.storage || '-'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Fecha de Recepción</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                {working.service?.receptionDate ? formatDate(working.service.receptionDate) : '-'}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Fecha de Operación</label>
                            <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                {working.service?.operationDate ? formatDate(working.service.operationDate) : '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Financiero */}
                <div className="border-t border-gray-200 pt-6 dark:border-gray-700">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                        Información Financiera
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div
                            onClick={() => setShowPurchasesModal(true)}
                            className="cursor-pointer rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                        >
                            <label className="cursor-pointer text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Compras
                            </label>
                            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                                {formatCurrency(Number(working.purchaseTotal || 0))}
                            </p>
                            <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                                Click para ver detalles
                            </p>
                        </div>
                        <div
                            onClick={() => setShowSalesModal(true)}
                            className="cursor-pointer rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                        >
                            <label className="cursor-pointer text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Ventas
                            </label>
                            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                                {formatCurrency(Number(working.saleTotal || 0))}
                            </p>
                            <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                                Click para ver detalles
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-600">
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Utilidad/Pérdida</label>
                            <p className={`mt-1 text-lg font-semibold ${Number(working.profitLoss || 0) >= 0
                                ? 'text-green-600 dark:text-green-400'
                                : 'text-red-600 dark:text-red-400'
                                }`}>
                                {formatCurrency(Number(working.profitLoss || 0))}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modales de Transacciones */}
            <WorkingTransactionsModal
                isOpen={showPurchasesModal}
                onClose={() => setShowPurchasesModal(false)}
                type="purchases"
                workingId={id}
                items={working.workingPurchases || []}
                onUpdate={loadWorking}
            />

            <WorkingTransactionsModal
                isOpen={showSalesModal}
                onClose={() => setShowSalesModal(false)}
                type="sales"
                workingId={id}
                items={working.workingSales || []}
                onUpdate={loadWorking}
            />
        </div>
    );
}
