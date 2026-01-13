'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { workingsService } from '@/services/workings.service';
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from 'sonner';
import type { Working } from '@/types/working';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiPlus, HiEye, HiPencil, HiTrash, HiShoppingCart, HiCurrencyDollar, HiDocumentDuplicate, HiSearch, HiX, HiDownload } from 'react-icons/hi';
import WorkingPurchasesModal from '@/components/workings/WorkingPurchasesModal';
import WorkingSalesModal from '@/components/workings/WorkingSalesModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { consigneesService, Consignee } from '@/services/consignees.service';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { es } from 'date-fns/locale';

export default function WorkingsPage() {
    const router = useRouter();
    const { canCreate, canUpdate, canDelete, canExport, canViewFinancial } = usePermissions();
    const [workings, setWorkings] = useState<Working[]>([]);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
    const [loading, setLoading] = useState(true);
    const [selectedWorking, setSelectedWorking] = useState<Working | null>(null);
    const [actionType, setActionType] = useState<'purchase' | 'sale' | null>(null);

    // Filters state
    const [consignees, setConsignees] = useState<Consignee[]>([]);
    const [filters, setFilters] = useState({
        receptionDate: null as Date | null,
        workingNumber: '',
        blBooking: '',
        consigneeId: '',
        state: '',
    });

    useEffect(() => {
        loadWorkings();
        loadConsignees();
    }, []);

    const loadConsignees = async () => {
        try {
            const data = await consigneesService.getAll();
            setConsignees(data);
        } catch (error) {
            console.error('Error loading consignees:', error);
        }
    };

    const loadWorkings = async (filtersOverride?: any) => {
        try {
            setLoading(true);
            const activeFilters = filtersOverride || filters;
            const queryFilters: any = {};

            if (activeFilters.receptionDate) {
                // Fix date timezone issue by sending YYYY-MM-DD string based on local date
                const date = activeFilters.receptionDate;
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                queryFilters.receptionDate = `${year}-${month}-${day}`;
            }
            if (activeFilters.workingNumber) queryFilters.workingNumber = activeFilters.workingNumber;
            if (activeFilters.blBooking) queryFilters.blBooking = activeFilters.blBooking;
            if (activeFilters.consigneeId) queryFilters.consigneeId = activeFilters.consigneeId;
            if (activeFilters.state) queryFilters.state = activeFilters.state;

            const data = await workingsService.getAll(queryFilters);
            setWorkings(data);
        } catch (error: any) {
            toast.error('Error al cargar workings');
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
            await workingsService.delete(deleteConfirm.id);
            toast.success('Working eliminado exitosamente');
            loadWorkings();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Error al eliminar');
        }
    };

    const handleOpenPurchases = (working: Working) => {
        setSelectedWorking(working);
        setActionType('purchase');
    };

    const handleOpenSales = (working: Working) => {
        setSelectedWorking(working);
        setActionType('sale');
    };

    const handleCloseModal = () => {
        setSelectedWorking(null);
        setActionType(null);
    };

    const handleUpdate = () => {
        loadWorkings();
    };

    const handleSearch = () => {
        loadWorkings();
    };

    const handleStateChange = async (id: string, newState: string) => {
        try {
            await workingsService.update(id, { state: newState });
            toast.success('Estado actualizado');
            loadWorkings();
        } catch (error) {
            console.error('Error updating state:', error);
            toast.error('Error al actualizar estado');
        }
    };

    const handleDuplicate = async (id: string) => {
        try {
            await workingsService.duplicate(id);
            toast.success('Working duplicado exitosamente');
            loadWorkings();
        } catch (error) {
            console.error('Error duplicating working:', error);
            toast.error('Error al duplicar working');
        }
    };

    const handleClearFilters = () => {
        const emptyFilters = {
            receptionDate: null,
            workingNumber: '',
            blBooking: '',
            consigneeId: '',
            state: '',
        };
        setFilters(emptyFilters);
        loadWorkings(emptyFilters);
    };

    const handleExportExcel = async () => {
        try {
            // Build query params from current filters
            const queryFilters: any = {};

            if (filters.receptionDate) {
                const date = filters.receptionDate;
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                queryFilters.receptionDate = `${year}-${month}-${day}`;
            }
            if (filters.workingNumber) queryFilters.workingNumber = filters.workingNumber;
            if (filters.blBooking) queryFilters.blBooking = filters.blBooking;
            if (filters.consigneeId) queryFilters.consigneeId = filters.consigneeId;
            if (filters.state) queryFilters.state = filters.state;

            const blob = await workingsService.exportExcel(queryFilters);

            // Download file
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `workings_export_${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(downloadUrl);

            toast.success('Exportado a Excel exitosamente');
        } catch (error: any) {
            console.error('Error exporting to Excel:', error);
            // Axios error handling
            const errorMessage = error.response?.data instanceof Blob
                ? await error.response.data.text()
                : error.response?.data?.message || error.message || 'Error al exportar a Excel';

            toast.error(errorMessage);
        }
    };

    const handleExportPDF = async () => {
        try {
            // Build query params from current filters
            const queryFilters: any = {};

            if (filters.receptionDate) {
                const date = filters.receptionDate;
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                queryFilters.receptionDate = `${year}-${month}-${day}`;
            }
            if (filters.workingNumber) queryFilters.workingNumber = filters.workingNumber;
            if (filters.blBooking) queryFilters.blBooking = filters.blBooking;
            if (filters.consigneeId) queryFilters.consigneeId = filters.consigneeId;
            if (filters.state) queryFilters.state = filters.state;

            const blob = await workingsService.exportPdf(queryFilters);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `workings_export_${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Exportado a PDF exitosamente');
        } catch (error: any) {
            console.error('Error exporting to PDF:', error);
            const errorMessage = error.response?.data instanceof Blob
                ? await error.response.data.text()
                : error.response?.data?.message || error.message || 'Error al exportar a PDF';
            toast.error(errorMessage);
        }
    };

    const handleDownloadPdf = async (id: string, workingNumber: string) => {
        try {
            const toastId = toast.loading('Generando PDF...');
            const blob = await workingsService.getWorkingPdf(id);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            // The user requested to open in new tab or download. 
            // Since the backend sends "inline", window.open is better for "viewing".
            // But if we want to force download we use the anchor tag.
            // Let's open in new tab as requested "Abrir el PDF en una nueva pestaña"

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
                        Workings
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Gestión de operaciones logísticas
                    </p>
                </div>

                <div className="flex gap-2">
                    {canExport('workings') && (
                        <>
                            <button
                                onClick={handleExportExcel}
                                className="flex items-center gap-2 rounded-lg border border-green-600 bg-white px-4 py-2 text-sm font-medium text-green-600 transition-colors hover:bg-green-50 dark:bg-gray-800 dark:text-green-400 dark:hover:bg-gray-700"
                                title="Exportar a Excel"
                            >
                                <HiDownload className="h-5 w-5" />
                                <span className="hidden sm:inline">Excel</span>
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="flex items-center gap-2 rounded-lg border border-red-600 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-gray-700"
                                title="Exportar a PDF"
                            >
                                <HiDownload className="h-5 w-5" />
                                <span className="hidden sm:inline">PDF</span>
                            </button>
                        </>
                    )}
                    {canCreate('workings') && (
                        <Link
                            href="/workings/new"
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            <HiPlus className="h-5 w-5" />
                            <span>Nuevo Working</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* Filters Section */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                        Filtros de Búsqueda
                    </h2>
                    {(filters.receptionDate || filters.workingNumber || filters.blBooking || filters.consigneeId || filters.state) && (
                        <button
                            onClick={handleClearFilters}
                            className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        >
                            <HiX className="h-3 w-3" />
                            Limpiar filtros
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Fecha Recepción
                        </label>
                        <DatePicker
                            selected={filters.receptionDate}
                            onChange={(date) => setFilters({ ...filters, receptionDate: date })}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            dateFormat="dd/MM/yyyy"
                            placeholderText="Seleccionar fecha"
                            locale={es}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Working
                        </label>
                        <input
                            type="text"
                            value={filters.workingNumber}
                            onChange={(e) => setFilters({ ...filters, workingNumber: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="Working #"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            BL/Booking
                        </label>
                        <input
                            type="text"
                            value={filters.blBooking}
                            onChange={(e) => setFilters({ ...filters, blBooking: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="BL/Booking"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Consignatario
                        </label>
                        <select
                            value={filters.consigneeId}
                            onChange={(e) => setFilters({ ...filters, consigneeId: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Todos</option>
                            {consignees.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Estado
                        </label>
                        <select
                            value={filters.state}
                            onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Todos</option>
                            <option value="CREADO">CREADO</option>
                            <option value="EN_PROCESO">EN PROCESO</option>
                            <option value="FINALIZADO">FINALIZADO</option>
                            <option value="CANCELADO">CANCELADO</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex justify-end border-t border-gray-100 pt-3 dark:border-gray-700">
                    <button
                        onClick={() => loadWorkings()}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900"
                    >
                        <HiSearch className="h-4 w-4" />
                        Buscar Resultados
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="grid gap-4 sm:hidden">
                {workings.length === 0 ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                        No se encontraron workings
                    </div>
                ) : (
                    workings.map((working) => (
                        <div key={working.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900 dark:text-white">
                                            {working.workingNumber || '-'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {working.service?.receptionDate ? formatDate(new Date(working.service.receptionDate)) : '-'}
                                    </p>
                                </div>
                                <select
                                    value={working.state || 'CREADO'}
                                    onChange={(e) => handleStateChange(working.id, e.target.value)}
                                    className={`rounded-full px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 ${working.state === 'CREADO' ? 'bg-green-100 text-green-800 focus:ring-green-500 dark:bg-green-900/30 dark:text-green-300' :
                                        working.state === 'EN_PROCESO' ? 'bg-yellow-100 text-yellow-800 focus:ring-yellow-500 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                            working.state === 'FINALIZADO' ? 'bg-blue-100 text-blue-800 focus:ring-blue-500 dark:bg-blue-900/30 dark:text-blue-300' :
                                                working.state === 'CANCELADO' ? 'bg-red-100 text-red-800 line-through focus:ring-red-500 dark:bg-red-900/30 dark:text-red-300' :
                                                    'bg-gray-100 text-gray-800 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-300'
                                        }`}
                                >
                                    <option value="CREADO">CREADO</option>
                                    <option value="EN_PROCESO">EN PROCESO</option>
                                    <option value="FINALIZADO">FINALIZADO</option>
                                    <option value="CANCELADO">CANCELADO</option>
                                </select>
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

                            {canViewFinancial('workings') && (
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
                            )}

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
                                {canUpdate('workings') && (
                                    <Link
                                        href={`/workings/${working.id}/edit`}
                                        className="rounded-lg bg-yellow-50 p-2 text-yellow-600 hover:bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400"
                                    >
                                        <HiPencil className="h-5 w-5" />
                                    </Link>
                                )}
                                {canViewFinancial('workings') && (
                                    <>
                                        <button
                                            onClick={() => handleOpenPurchases(working)}
                                            className="rounded-lg bg-purple-50 p-2 text-purple-600 hover:bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400"
                                        >
                                            <HiShoppingCart className="h-5 w-5" />
                                        </button>
                                    </>
                                )}
                                {canCreate('workings') && (
                                    <button
                                        onClick={() => handleDuplicate(working.id)}
                                        className="rounded-lg bg-teal-50 p-2 text-teal-600 hover:bg-teal-100 dark:bg-teal-900/20 dark:text-teal-400"
                                    >
                                        <HiDocumentDuplicate className="h-5 w-5" />
                                    </button>
                                )}
                                {canDelete('workings') && (
                                    <button
                                        onClick={() => handleDelete(working.id)}
                                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400"
                                    >
                                        <HiTrash className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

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
                                {canViewFinancial('workings') && (
                                    <>
                                        <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 lg:table-cell">
                                            Compras
                                        </th>
                                        <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 lg:table-cell">
                                            Ventas
                                        </th>
                                        <th className="hidden px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3 md:table-cell">
                                            Utilidad
                                        </th>
                                    </>
                                )}
                                <th className="px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:px-4 sm:py-3">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                            {workings.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                        No se encontraron workings
                                    </td>
                                </tr>
                            ) : (
                                workings.map((working) => (
                                    <tr key={working.id} className="group transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="whitespace-nowrap px-3 py-2 text-xs font-medium text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm">
                                            {working.workingNumber || '-'}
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
                                            <select
                                                value={working.state || 'CREADO'}
                                                onChange={(e) => handleStateChange(working.id, e.target.value)}
                                                className={`rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 ${working.state === 'CREADO' ? 'bg-green-100 text-green-800 focus:ring-green-500 dark:bg-green-900/30 dark:text-green-300' :
                                                    working.state === 'EN_PROCESO' ? 'bg-yellow-100 text-yellow-800 focus:ring-yellow-500 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                                        working.state === 'FINALIZADO' ? 'bg-blue-100 text-blue-800 focus:ring-blue-500 dark:bg-blue-900/30 dark:text-blue-300' :
                                                            working.state === 'CANCELADO' ? 'bg-red-100 text-red-800 line-through focus:ring-red-500 dark:bg-red-900/30 dark:text-red-300' :
                                                                'bg-gray-100 text-gray-800 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-300'
                                                    }`}
                                            >
                                                <option value="CREADO">CREADO</option>
                                                <option value="EN_PROCESO">EN PROCESO</option>
                                                <option value="FINALIZADO">FINALIZADO</option>
                                                <option value="CANCELADO">CANCELADO</option>
                                            </select>
                                        </td>
                                        {canViewFinancial('workings') && (
                                            <>
                                                <td className="hidden whitespace-nowrap px-3 py-2 text-right text-xs text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm lg:table-cell">
                                                    {formatCurrency(Number(working.purchaseTotal || 0))}
                                                </td>
                                                <td className="hidden whitespace-nowrap px-3 py-2 text-right text-xs text-gray-900 dark:text-white sm:px-4 sm:py-2 sm:text-sm lg:table-cell">
                                                    {formatCurrency(Number(working.saleTotal || 0))}
                                                </td>
                                                <td className={`hidden whitespace-nowrap px-3 py-2 text-right text-xs font-semibold sm:px-4 sm:py-2 sm:text-sm md:table-cell ${Number(working.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                    {formatCurrency(Number(working.profitLoss || 0))}
                                                </td>
                                            </>
                                        )}
                                        <td className="whitespace-nowrap px-3 py-2 text-center text-xs sm:px-4 sm:py-2 sm:text-sm">
                                            <div className="flex flex-col items-center gap-1">
                                                {/* Primera fila: Ver, PDF, Compras */}
                                                <div className="flex justify-center gap-1">
                                                    <Link
                                                        href={`/workings/${working.id}`}
                                                        className="rounded-md p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                                        title="Ver"
                                                    >
                                                        <HiEye className="h-4 w-4" />
                                                    </Link>
                                                    {working.state === 'FINALIZADO' && (
                                                        <button
                                                            onClick={() =>
                                                                handleDownloadPdf(
                                                                    working.id,
                                                                    working.workingNumber || working.id
                                                                )
                                                            }
                                                            className="rounded-md p-1 text-orange-600 transition-colors hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-900/20"
                                                            title="Descargar PDF"
                                                        >
                                                            <HiDownload className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                    {canViewFinancial('workings') && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenPurchases(working)}
                                                                className="rounded-md p-1 text-purple-600 transition-colors hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20"
                                                                title="Compras"
                                                            >
                                                                <HiShoppingCart className="h-4 w-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>

                                                {/* Segunda fila: Editar, Duplicar, Eliminar */}
                                                <div className="flex justify-center gap-1">
                                                    {canUpdate('workings') && (
                                                        <Link
                                                            href={`/workings/${working.id}/edit`}
                                                            className="rounded-md p-1 text-yellow-600 transition-colors hover:bg-yellow-50 dark:text-yellow-400 dark:hover:bg-yellow-900/20"
                                                            title="Editar"
                                                        >
                                                            <HiPencil className="h-4 w-4" />
                                                        </Link>
                                                    )}

                                                    {canCreate('workings') && (
                                                        <button
                                                            onClick={() => handleDuplicate(working.id)}
                                                            className="rounded-md p-1 text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-900/20"
                                                            title="Duplicar"
                                                        >
                                                            <HiDocumentDuplicate className="h-4 w-4" />
                                                        </button>
                                                    )}

                                                    {canDelete('workings') && (
                                                        <button
                                                            onClick={() => handleDelete(working.id)}
                                                            className="rounded-md p-1 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                                                            title="Eliminar"
                                                        >
                                                            <HiTrash className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedWorking && actionType === 'purchase' && (
                <WorkingPurchasesModal
                    working={selectedWorking}
                    isOpen={true}
                    onClose={handleCloseModal}
                    onUpdate={handleUpdate}
                />
            )}

            {selectedWorking && actionType === 'sale' && (
                <WorkingSalesModal
                    working={selectedWorking}
                    isOpen={true}
                    onClose={handleCloseModal}
                    onUpdate={handleUpdate}
                />
            )}

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                title="Eliminar Working"
                message="¿Está seguro de eliminar este working? Esta acción no se puede deshacer."
                onConfirm={confirmDelete}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
            />
        </div>
    );
}
