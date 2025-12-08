'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { workingsService } from '@/services/workings.service';
import { toast } from 'sonner';
import type { Working } from '@/types/working';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiArrowLeft, HiPencil } from 'react-icons/hi';
import { chargesService } from '@/services/charges.service';
import { containerTypesService } from '@/services/container-types.service';

import TransactionDetailModal from '@/components/workings/TransactionDetailModal';
import WorkingTransactionsModal from '@/components/workings/WorkingTransactionsModal';
import { WorkingSale, WorkingPurchase } from '@/types/working';

export default function WorkingDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [working, setWorking] = useState<Working | null>(null);
    const [loading, setLoading] = useState(true);
    const [showPurchasesModal, setShowPurchasesModal] = useState(false);
    const [showSalesModal, setShowSalesModal] = useState(false);
    const [charges, setCharges] = useState<any[]>([]);
    const [containerTypes, setContainerTypes] = useState<any[]>([]);
    
    // Detail Modal State
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<WorkingSale | WorkingPurchase | null>(null);
    const [detailType, setDetailType] = useState<'sale' | 'purchase'>('sale');

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            const [workingData, chargesData, containerTypesData] = await Promise.all([
                workingsService.getById(id),
                chargesService.findAll(),
                containerTypesService.getAll(),
            ]);
            setWorking(workingData);
            setCharges(chargesData);
            setContainerTypes(containerTypesData);
        } catch (error: any) {
            toast.error('Error al cargar el working');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleItemClick = (item: WorkingSale | WorkingPurchase, type: 'sale' | 'purchase') => {
        setSelectedItem(item);
        setDetailType(type);
        setDetailModalOpen(true);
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
                        Detalle del Working {working.workingNumber && <span className="text-gray-500">#{working.workingNumber}</span>}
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

            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:p-6">
                {/* Información Básica */}
                <div className="mb-6">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                        Información Básica
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Nave</label>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{working.ship || '-'}</p>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">BL/Booking</label>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{working.blBooking || '-'}</p>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Destino</label>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{working.destiny || '-'}</p>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Cliente</label>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{working.client?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Consignatario</label>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{working.consignee?.name || '-'}</p>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Estado</label>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                working.state === 'FINALIZADO' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                working.state === 'EN_PROCESO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                working.state === 'OBSERVADO' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                            }`}>
                                {working.state || 'CREADO'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Servicios/Ventas Asociados */}
                <div className="mb-6 border-t border-gray-200 pt-6 dark:border-gray-700">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                        Servicios/Ventas Asociados
                    </h2>
                    
                    {working.workingSales && working.workingSales.length > 0 ? (
                        <>
                            {/* Mobile Card View */}
                            <div className="grid gap-4 sm:hidden">
                                {working.workingSales.map((sale, index) => {
                                    let days = '-';
                                    if (sale.operationDate && sale.receptionDate) {
                                        const start = new Date(sale.receptionDate);
                                        const end = new Date(sale.operationDate);
                                        const diffTime = Math.abs(end.getTime() - start.getTime());
                                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                                        days = diffDays.toString();
                                    }

                                    return (
                                        <div 
                                            key={sale.id || index}
                                            onClick={() => handleItemClick(sale, 'sale')}
                                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            <div className="mb-3 flex items-start justify-between">
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {sale.service?.name || sale.serviceId}
                                                    </p>
                                                    <span className={`mt-1 inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${sale.type === 'Service'
                                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                            : sale.type === 'Product'
                                                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                                                                : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                                        }`}>
                                                        {sale.type === 'Service' ? 'Servicio' : sale.type === 'Product' ? 'Producto' : 'Mixto'}
                                                    </span>
                                                </div>
                                                <p className="font-bold text-gray-900 dark:text-white">
                                                    {formatCurrency(Number(sale.netValue || 0))}
                                                </p>
                                            </div>

                                            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                                                <div className="flex justify-between">
                                                    <span>Carga:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{charges.find(c => c.id === sale.chargeId)?.name || '-'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Contenedor:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">
                                                        {containerTypes.find(c => c.id === sale.containerTypeId)?.name || '-'}
                                                        {sale.brandContainer && <span className="ml-1 text-gray-400">({sale.brandContainer})</span>}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Cantidad:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{sale.quantity}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Peso:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{sale.weight ? `${sale.weight} kg` : '-'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Días Almacenamiento:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{days}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Desktop Table View */}
                            <div className="hidden overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:block">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                                            <tr>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Nombre
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Precio (Neto)
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Carga
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Contenedor
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Cantidad
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Peso
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Almacenamiento
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                            {working.workingSales.map((sale, index) => {
                                                let days = '-';
                                                if (sale.operationDate && sale.receptionDate) {
                                                    const start = new Date(sale.receptionDate);
                                                    const end = new Date(sale.operationDate);
                                                    const diffTime = Math.abs(end.getTime() - start.getTime());
                                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                                                    days = diffDays.toString();
                                                }

                                                return (
                                                    <tr 
                                                        key={sale.id || index} 
                                                        className="cursor-pointer transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                        onClick={() => handleItemClick(sale, 'sale')}
                                                    >
                                                        <td className="whitespace-nowrap px-4 py-2">
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                                    {sale.service?.name || sale.serviceId}
                                                                </span>
                                                                <span className={`mt-0.5 inline-flex w-fit items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${sale.type === 'Service'
                                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                                        : sale.type === 'Product'
                                                                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                                                                            : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                                                    }`}>
                                                                    {sale.type === 'Service' ? 'Servicio' : sale.type === 'Product' ? 'Producto' : 'Mixto'}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300 font-medium">
                                                            {formatCurrency(Number(sale.netValue || 0))}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {charges.find(c => c.id === sale.chargeId)?.name || '-'}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {containerTypes.find(c => c.id === sale.containerTypeId)?.name || '-'}
                                                            {sale.brandContainer && <span className="block text-xs text-gray-400">{sale.brandContainer}</span>}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {sale.quantity}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {sale.weight ? `${sale.weight} kg` : '-'}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {days}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">No hay servicios asociados.</p>
                    )}
                </div>

                {/* Compras Asociadas */}
                <div className="mb-6 border-t border-gray-200 pt-6 dark:border-gray-700">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                        Compras Asociadas
                    </h2>
                    
                    {working.workingPurchases && working.workingPurchases.length > 0 ? (
                        <>
                            {/* Mobile Card View */}
                            <div className="grid gap-4 sm:hidden">
                                {working.workingPurchases.map((purchase, index) => (
                                    <div 
                                        key={purchase.id || index}
                                        onClick={() => handleItemClick(purchase, 'purchase')}
                                        className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <div className="mb-3 flex items-start justify-between">
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                    {purchase.product?.name || 'Producto sin nombre'}
                                                </p>
                                                <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                    purchase.state === 'FINALIZADO' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                                    purchase.state === 'EN_PROCESO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                }`}>
                                                    {purchase.state || 'CREADO'}
                                                </span>
                                            </div>
                                            <p className="font-bold text-gray-900 dark:text-white">
                                                {formatCurrency(Number(purchase.grossValue || 0))}
                                                <span className="block text-[10px] font-normal text-gray-500 dark:text-gray-400">Total</span>
                                            </p>
                                        </div>

                                        <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                                            <div className="flex justify-between">
                                                <span>Precio Neto:</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(Number(purchase.netValue || 0))}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>IVA:</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(Number(purchase.iva || 0))}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Fecha:</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{purchase.purchaseOrderDate ? formatDate(purchase.purchaseOrderDate) : '-'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Desktop Table View */}
                            <div className="hidden overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:block">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                                            <tr>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Producto
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Precio (Neto)
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    IVA
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Total
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Fecha
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Estado
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                            {working.workingPurchases.map((purchase, index) => (
                                                <tr 
                                                    key={purchase.id || index} 
                                                    className="cursor-pointer transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    onClick={() => handleItemClick(purchase, 'purchase')}
                                                >
                                                    <td className="whitespace-nowrap px-4 py-2">
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {purchase.product?.name || 'Producto sin nombre'}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300 font-medium">
                                                        {formatCurrency(Number(purchase.netValue || 0))}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                        {formatCurrency(Number(purchase.iva || 0))}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                        {formatCurrency(Number(purchase.grossValue || 0))}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                        {purchase.purchaseOrderDate ? formatDate(purchase.purchaseOrderDate) : '-'}
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-2">
                                                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                            purchase.state === 'FINALIZADO' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                                            purchase.state === 'EN_PROCESO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                                            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                        }`}>
                                                            {purchase.state || 'CREADO'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">No hay compras asociadas.</p>
                    )}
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
                onUpdate={loadData}
            />

            <WorkingTransactionsModal
                isOpen={showSalesModal}
                onClose={() => setShowSalesModal(false)}
                type="sales"
                workingId={id}
                items={working.workingSales || []}
                onUpdate={loadData}
            />

            {/* Detail Modal */}
            <TransactionDetailModal
                isOpen={detailModalOpen}
                onClose={() => setDetailModalOpen(false)}
                type={detailType}
                data={selectedItem}
                charges={charges}
                containerTypes={containerTypes}
            />
        </div>
    );
}
