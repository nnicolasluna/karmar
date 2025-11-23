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

    const loadWorkings = async () => {
        try {
            const queryFilters: any = {};
            if (filters.receptionDate) queryFilters.receptionDate = filters.receptionDate.toISOString();
            if (filters.workingNumber) queryFilters.workingNumber = filters.workingNumber;
            if (filters.blBooking) queryFilters.blBooking = filters.blBooking;
            if (filters.consigneeId) queryFilters.consigneeId = filters.consigneeId;
            if (filters.state) queryFilters.state = filters.state;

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
        setFilters({
            receptionDate: null,
            workingNumber: '',
            blBooking: '',
            consigneeId: '',
            state: '',
        });
    };

    const handleExportExcel = () => {
        try {
            // Prepare data with state for coloring
            const data = workings.map(w => ({
                'Número Working': w.workingNumber || '',
                'Nave': w.ship || '',
                'Turno': w.turn || '',
                'Cliente': w.client?.name || '',
                'Consignatario': w.consignee?.name || '',
                'Servicio': w.service?.name || '',
                'Tipo Contenedor': w.containerType?.name || '',
                'Carga': w.charge?.name || '',
                'BL/Booking': w.blBooking || '',
                'Cantidad': w.quantity || 0,
                'Peso': w.weight || 0,
                'Marca Contenedor': w.brandContainer || '',
                'Fecha Recepción': w.receptionDate ? formatDate(w.receptionDate) : '',
                'Fecha Operación': w.operationDate ? formatDate(w.operationDate) : '',
                'Almacenamiento': w.storage || '',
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
                w.receptionDate ? formatDate(w.receptionDate) : 'N/A',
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
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                            Fecha Recepción
                        </label>
                        <DatePicker
                            selected={filters.receptionDate}
                            onChange={(date) => setFilters({ ...filters, receptionDate: date })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Todos</option>
                            <option value="CREADO">CREADO</option>
                            <option value="EN_PROCESO">EN PROCESO</option>
                            <option value="FINALIZADO">FINALIZADO</option>
                            <option value="CANCELADO">CANCELADO</option>
                        </select>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                        <button
                            onClick={handleSearch}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            <HiSearch className="h-5 w-5" />
                            Buscar
                        </button>
                        <button
                            onClick={handleClearFilters}
                            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            <HiX className="h-5 w-5" />
                            Limpiar
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900">
                            <tr>
                                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Working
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
                                    Carga
                                </th>
                                <th className="hidden px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                    F. Recepción
                                </th>
                                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Estado
                                </th>
                                {permissions.canViewFinancialData(user) && (
                                    <>
                                        <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 2xl:table-cell">
                                            Compras
                                        </th>
                                        <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 2xl:table-cell">
                                            Ventas
                                        </th>
                                        <th className="hidden px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300 lg:table-cell">
                                            Utilidad
                                        </th>
                                    </>
                                )}
                                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {workings.map((working) => (
                                <tr key={working.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-3 py-2 text-xs font-medium text-gray-900 dark:text-white">
                                        {working.workingNumber || '-'}
                                    </td>
                                    <td className="hidden px-3 py-2 text-xs text-gray-600 dark:text-gray-400 md:table-cell">
                                        {working.blBooking || '-'}
                                    </td>
                                    <td className="px-3 py-2 text-xs text-gray-600 dark:text-gray-400">
                                        {working.client?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-2 text-xs text-gray-600 dark:text-gray-400 sm:table-cell">
                                        {working.ship || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">
                                        {working.service?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.containerType?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-2 text-center text-xs text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.quantity || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 xl:table-cell">
                                        {working.charge?.name || '-'}
                                    </td>
                                    <td className="hidden px-3 py-3 text-sm text-gray-600 dark:text-gray-400 lg:table-cell">
                                        {working.receptionDate ? formatDate(working.receptionDate) : '-'}
                                    </td>
                                    <td className="px-3 py-2 text-xs">
                                        <select
                                            value={working.state || 'CREADO'}
                                            onChange={(e) => handleStateChange(working.id, e.target.value)}
                                            className={`rounded-full px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 ${working.state === 'CREADO' ? 'bg-green-100 text-green-800 focus:ring-green-500 dark:bg-green-900 dark:text-green-200' :
                                                working.state === 'EN_PROCESO' ? 'bg-yellow-100 text-yellow-800 focus:ring-yellow-500 dark:bg-yellow-900 dark:text-yellow-200' :
                                                    working.state === 'FINALIZADO' ? 'bg-red-100 text-red-800 focus:ring-red-500 dark:bg-red-900 dark:text-red-200' :
                                                        working.state === 'CANCELADO' ? 'bg-red-100 text-red-800 line-through focus:ring-red-500 dark:bg-red-900 dark:text-red-200' :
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
                                            <td className="hidden px-3 py-3 text-right text-sm text-gray-900 dark:text-white 2xl:table-cell">
                                                {formatCurrency(Number(working.purchaseTotal || 0))}
                                            </td>
                                            <td className="hidden px-3 py-3 text-right text-sm text-gray-900 dark:text-white 2xl:table-cell">
                                                {formatCurrency(Number(working.saleTotal || 0))}
                                            </td>
                                            <td className={`hidden px-3 py-2 text-right text-xs font-semibold lg:table-cell ${Number(working.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {formatCurrency(Number(working.profitLoss || 0))}
                                            </td>
                                        </>
                                    )}
                                    <td className="px-2 py-2 text-center text-sm">
                                        <div className="flex flex-col gap-1">
                                            {/* Primera fila: Ver, Compras, Ventas */}
                                            <div className="flex justify-center gap-0.5">
                                                <Link
                                                    href={`/workings/${working.id}`}
                                                    className="rounded p-0.5 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    title="Ver"
                                                >
                                                    <HiEye className="h-4 w-4" />
                                                </Link>
                                                {permissions.canViewFinancialData(user) && (
                                                    <>
                                                        <button
                                                            onClick={() => handleOpenPurchases(working)}
                                                            className="rounded p-0.5 text-purple-600 transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20"
                                                            title="Compras"
                                                        >
                                                            <HiShoppingCart className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleOpenSales(working)}
                                                            className="rounded p-0.5 text-green-600 transition-colors hover:bg-green-50 dark:hover:bg-green-900/20"
                                                            title="Ventas"
                                                        >
                                                            <HiCurrencyDollar className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>

                                            {/* Segunda fila: Editar, Duplicar, Eliminar */}
                                            <div className="flex justify-center gap-0.5">
                                                <PermissionGuard action="edit_working">
                                                    <Link
                                                        href={`/workings/${working.id}/edit`}
                                                        className="rounded p-0.5 text-yellow-600 transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                                                        title="Editar"
                                                    >
                                                        <HiPencil className="h-4 w-4" />
                                                    </Link>
                                                </PermissionGuard>

                                                <PermissionGuard action="create_working">
                                                    <button
                                                        onClick={() => handleDuplicate(working.id)}
                                                        className="rounded p-0.5 text-teal-600 transition-colors hover:bg-teal-50 dark:hover:bg-teal-900/20"
                                                        title="Duplicar"
                                                    >
                                                        <HiDocumentDuplicate className="h-4 w-4" />
                                                    </button>
                                                </PermissionGuard>

                                                <PermissionGuard action="delete_working">
                                                    <button
                                                        onClick={() => handleDelete(working.id)}
                                                        className="rounded p-0.5 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        title="Eliminar"
                                                    >
                                                        <HiTrash className="h-4 w-4" />
                                                    </button>
                                                </PermissionGuard>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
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
