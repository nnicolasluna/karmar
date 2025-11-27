'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { workingsService } from '@/services/workings.service';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import { permissions } from '@/lib/permissions';
import { useAuthStore } from '@/store/auth-store';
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
import * as XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function WorkingsPage() {
    const router = useRouter();
    const { user } = useAuthStore();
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

    const handleExportExcel = () => {
        try {
            // Prepare data with state for coloring
            const data = workings.map(w => ({
                'Número Working': w.workingNumber || '',
                'Nave': w.ship || '',
                'Turno': w.service?.turn || '',
                'Cliente': w.client?.name || '',
                'Consignatario': w.consignee?.name || '',
                'Servicio': w.service?.name || '',
                'Tipo Contenedor': w.service?.containerType?.name || '',
                'Carga': w.service?.charge?.name || '',
                'BL/Booking': w.blBooking || '',
                'Cantidad': w.service?.quantity || 0,
                'Peso': w.service?.weight || 0,
                'Marca Contenedor': w.service?.brandContainer || '',
                'Fecha Recepción': w.service?.receptionDate ? formatDate(w.service.receptionDate) : '',
                'Fecha Operación': w.service?.operationDate ? formatDate(w.service.operationDate) : '',
                'Almacenamiento': w.service?.storage || '',
                'Estado': w.state || '',
                'Factura': w.invoice?.number || w.invoiceId || '',
                'Creado Por': w.createUser ? `${w.createUser.name} ${w.createUser.lastName || ''}` : '',
                'Fecha Traslado EPI': w.workingAdditionalData?.epiTranslateDate ? formatDate(w.workingAdditionalData.epiTranslateDate) : '',
                'Devolución Vacío': w.workingAdditionalData?.emptyReturn ? formatDate(w.workingAdditionalData.emptyReturn) : '',
                'Pago Gate': w.workingAdditionalData?.paidGate ? formatDate(w.workingAdditionalData.paidGate) : '',
                'Demurrage': w.workingAdditionalData?.demurrage ? formatDate(w.workingAdditionalData.demurrage) : '',
                'Total Compras': w.purchaseTotal || 0,
                'Total Ventas': w.saleTotal || 0,
                'Utilidad': w.profitLoss || 0,
            }));

            const ws = XLSX.utils.json_to_sheet(data);

            // Auto-width columns based on content
            const colWidths = Object.keys(data[0] || {}).map((key) => {
                const maxLength = Math.max(
                    key.length,
                    ...data.map((row: any) => String(row[key] || '').length)
                );
                return { wch: Math.min(maxLength + 2, 50) };
            });
            ws['!cols'] = colWidths;

            // Apply row colors based on state
            const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
            const stateColumnIndex = Object.keys(data[0]).indexOf('Estado');

            for (let row = 1; row <= range.e.r; row++) { // Start from 1 to skip header
                const stateCellAddress = XLSX.utils.encode_cell({ r: row, c: stateColumnIndex });
                const stateCell = ws[stateCellAddress];
                const state = stateCell?.v;

                // Define colors based on state
                let bgColor = 'FFFFFF'; // Default white
                let fontStrike = false;

                if (state === 'CREADO') {
                    bgColor = 'C6EFCE'; // Light green
                } else if (state === 'EN_PROCESO') {
                    bgColor = 'FFEB9C'; // Light yellow
                } else if (state === 'FINALIZADO') {
                    bgColor = 'FFC7CE'; // Light red
                } else if (state === 'CANCELADO') {
                    bgColor = 'FFC7CE'; // Light red
                    fontStrike = true;
                }

                // Apply styling to all cells in the row
                for (let col = range.s.c; col <= range.e.c; col++) {
                    const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                    if (!ws[cellAddress]) ws[cellAddress] = { t: 's', v: '' };

                    ws[cellAddress].s = {
                        fill: { fgColor: { rgb: bgColor } },
                        font: fontStrike ? { strike: true } : {},
                        alignment: { vertical: 'center', horizontal: 'left' },
                    };
                }
            }

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Workings');
            XLSX.writeFile(wb, `workings_export_${new Date().toISOString().split('T')[0]}.xlsx`);
            toast.success('Exportado a Excel exitosamente');
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            toast.error('Error al exportar a Excel');
        }
    };

    const handleExportPDF = () => {
        try {
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.text('Reporte de Workings', 14, 22);
            doc.setFontSize(11);
            doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 30);

            const tableColumn = ["Working #", "Cliente", "Consignatario", "Servicio", "BL/Booking", "Fecha", "Estado", "Profit"];
            const tableRows = workings.map(w => [
                w.workingNumber || w.ship || 'N/A',
                w.client?.name || 'N/A',
                w.consignee?.name || 'N/A',
                w.service?.name || 'N/A',
                w.blBooking || 'N/A',
                w.service?.receptionDate ? formatDate(w.service.receptionDate) : 'N/A',
                w.state || 'N/A',
                formatCurrency(w.profitLoss || 0)
            ]);

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                styles: { fontSize: 8 },
                headStyles: { fillColor: [41, 128, 185] },
            });

            doc.save(`workings_export_${new Date().toISOString().split('T')[0]}.pdf`);
            toast.success('Exportado a PDF exitosamente');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
            toast.error('Error al exportar a PDF');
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
                    {permissions.canExportData(user) && (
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
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            Fecha Recepción
                        </label>
                        <DatePicker
                            selected={filters.receptionDate}
                            onChange={(date) => setFilters({ ...filters, receptionDate: date })}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            dateFormat="dd/MM/yyyy"
                            placeholderText="Seleccionar fecha"
                            locale={es}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            Working
                        </label>
                        <input
                            type="text"
                            value={filters.workingNumber}
                            onChange={(e) => setFilters({ ...filters, workingNumber: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="Working #"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            BL/Booking
                        </label>
                        <input
                            type="text"
                            value={filters.blBooking}
                            onChange={(e) => setFilters({ ...filters, blBooking: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="BL/Booking"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            Consignatario
                        </label>
                        <select
                            value={filters.consigneeId}
                            onChange={(e) => setFilters({ ...filters, consigneeId: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Todos</option>
                            {consignees.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            Estado
                        </label>
                        <select
                            value={filters.state}
                            onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Working
                                </th>
                                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 md:table-cell">
                                    BL/Booking
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Cliente
                                </th>
                                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 sm:table-cell">
                                    Nave
                                </th>

                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Estado
                                </th>
                                {permissions.canViewFinancialData(user) && (
                                    <>
                                        <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 lg:table-cell">
                                            Compras
                                        </th>
                                        <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 lg:table-cell">
                                            Ventas
                                        </th>
                                        <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 md:table-cell">
                                            Utilidad
                                        </th>
                                    </>
                                )}
                                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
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
                                        <td className="whitespace-nowrap px-4 py-2 text-sm font-medium text-gray-900 dark:text-white">
                                            {working.workingNumber || '-'}
                                        </td>
                                        <td className="hidden whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300 md:table-cell">
                                            {working.blBooking || '-'}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                            {working.client?.name || '-'}
                                        </td>
                                        <td className="hidden whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300 sm:table-cell">
                                            {working.ship || '-'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-2 text-sm">
                                            <select
                                                value={working.state || 'CREADO'}
                                                onChange={(e) => handleStateChange(working.id, e.target.value)}
                                                className={`rounded-full px-2 py-0.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 ${working.state === 'CREADO' ? 'bg-green-100 text-green-800 focus:ring-green-500 dark:bg-green-900/30 dark:text-green-300' :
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
                                        {permissions.canViewFinancialData(user) && (
                                            <>
                                                <td className="hidden whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900 dark:text-white lg:table-cell">
                                                    {formatCurrency(Number(working.purchaseTotal || 0))}
                                                </td>
                                                <td className="hidden whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900 dark:text-white lg:table-cell">
                                                    {formatCurrency(Number(working.saleTotal || 0))}
                                                </td>
                                                <td className={`hidden whitespace-nowrap px-4 py-2 text-right text-sm font-semibold md:table-cell ${Number(working.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                    {formatCurrency(Number(working.profitLoss || 0))}
                                                </td>
                                            </>
                                        )}
                                        <td className="whitespace-nowrap px-4 py-2 text-center text-sm">
                                            <div className="flex flex-col items-center gap-1">
                                                {/* Primera fila: Ver, Compras, Ventas */}
                                                <div className="flex justify-center gap-1">
                                                    <Link
                                                        href={`/workings/${working.id}`}
                                                        className="rounded-md p-1 text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                                        title="Ver"
                                                    >
                                                        <HiEye className="h-4 w-4" />
                                                    </Link>
                                                    {permissions.canViewFinancialData(user) && (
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
                                                    <PermissionGuard action="edit_working">
                                                        <Link
                                                            href={`/workings/${working.id}/edit`}
                                                            className="rounded-md p-1 text-yellow-600 transition-colors hover:bg-yellow-50 dark:text-yellow-400 dark:hover:bg-yellow-900/20"
                                                            title="Editar"
                                                        >
                                                            <HiPencil className="h-4 w-4" />
                                                        </Link>
                                                    </PermissionGuard>

                                                    <PermissionGuard action="create_working">
                                                        <button
                                                            onClick={() => handleDuplicate(working.id)}
                                                            className="rounded-md p-1 text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-900/20"
                                                            title="Duplicar"
                                                        >
                                                            <HiDocumentDuplicate className="h-4 w-4" />
                                                        </button>
                                                    </PermissionGuard>

                                                    <PermissionGuard action="delete_working">
                                                        <button
                                                            onClick={() => handleDelete(working.id)}
                                                            className="rounded-md p-1 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                                                            title="Eliminar"
                                                        >
                                                            <HiTrash className="h-4 w-4" />
                                                        </button>
                                                    </PermissionGuard>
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
