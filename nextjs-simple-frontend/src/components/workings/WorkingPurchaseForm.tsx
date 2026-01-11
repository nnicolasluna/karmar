'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import apiClient from '@/services/api';
import { providersService } from '@/services/providers.service';
import { formatCurrency } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const purchaseSchema = z.object({
    providerId: z.string().min(1, 'Proveedor es requerido'),
    productId: z.string().min(1, 'Producto es requerido'),
    netValue: z.number().min(0, 'Valor neto debe ser mayor o igual a 0'),
    iva: z.number().min(0, 'IVA debe ser mayor o igual a 0'),
    grossValue: z.number().min(0),
    state: z.string().min(1, 'Estado es requerido'),
    invoiceNumber: z.string().optional(),
    notes: z.string().optional(),
    purchaseOrderDate: z.date().optional(),
});

type PurchaseFormData = z.infer<typeof purchaseSchema>;

interface WorkingPurchaseFormProps {
    workingId: string;
    initialData?: any;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function WorkingPurchaseForm({
    workingId,
    initialData,
    onSuccess,
    onCancel,
}: WorkingPurchaseFormProps) {
const [isSubmitting, setIsSubmitting] = useState(false);
    const [providers, setProviders] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
    const [selectedProviderId, setSelectedProviderId] = useState<string>(
        initialData?.product?.providerId?.toString() || ''
    );
    const [selectedDate, setSelectedDate] = useState<Date | null>(
        initialData?.purchaseOrderDate ? new Date(initialData.purchaseOrderDate) : new Date()
    );

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<PurchaseFormData>({
        resolver: zodResolver(purchaseSchema),
        defaultValues: initialData ? {
            providerId: initialData.product?.providerId?.toString() || '',
            productId: initialData.productId?.toString() || '',
            netValue: initialData.netValue || 0,
            iva: initialData.iva || 0,
            grossValue: initialData.grossValue || 0,
            state: initialData.state || 'CREADO',
            invoiceNumber: initialData.invoiceNumber || '',
            notes: initialData.notes || '',
        } : {
            providerId: '',
            productId: '',
            netValue: 0,
            iva: 0,
            grossValue: 0,
            state: 'CREADO',
            invoiceNumber: '',
            notes: '',
        },
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [providersData, productsData] = await Promise.all([
                    providersService.getAll(),
                    apiClient.get('/products').then(res => res.data)
                ]);
                setProviders(providersData);
                setProducts(productsData);
            } catch (error) {
                console.error('Error fetching data:', error);
                toast.error('Error al cargar datos');
            }
        };
        fetchData();
    }, []);

    // Filter products by selected provider
    useEffect(() => {
        if (selectedProviderId) {
            const filtered = products.filter(
                (p) => p.providerId?.toString() === selectedProviderId
            );
            setFilteredProducts(filtered);
        } else {
            setFilteredProducts([]);
        }
    }, [selectedProviderId, products]);

    // Handle provider change
    const handleProviderChange = (providerId: string) => {
        setSelectedProviderId(providerId);
        setValue('providerId', providerId);
        // Reset product selection when provider changes
        setValue('productId', '');
    };

    // Auto-calculate grossValue when netValue or iva changes
    const netValue = watch('netValue');
    const iva = watch('iva');

    useEffect(() => {
        const gross = Number(netValue || 0) + Number(iva || 0);
        setValue('grossValue', gross);
    }, [netValue, iva, setValue]);

    const onSubmit = async (data: PurchaseFormData) => {
        try {
            setIsSubmitting(true);

            const basePayload = {
                productId: Number(data.productId),
                netValue: Number(data.netValue),
                iva: Number(data.iva),
                grossValue: Number(data.grossValue),
                state: data.state,
                invoiceNumber: data.invoiceNumber || '',
                notes: data.notes || '',
                purchaseOrderDate: selectedDate?.toISOString() || new Date().toISOString(),
            };

            if (initialData) {
                // Para actualización: Solo basePayload (sin workingId)
                await apiClient.patch(`/workings/purchases/${initialData.id}`, basePayload);
                toast.success('Compra actualizada exitosamente');
            } else {
                // Para creación: basePayload + workingId
                const createPayload = {
                    ...basePayload,
                    workingId: Number(workingId),
                };
                await apiClient.post('/workings/purchases', createPayload);
                toast.success('Compra creada exitosamente');
            }

            onSuccess();
        } catch (error: any) {
            console.error('Error:', error);
            const errorMessage = error.response?.data?.message;
            
            if (Array.isArray(errorMessage)) {
                errorMessage.forEach((msg: string) => toast.error(msg));
            } else if (typeof errorMessage === 'string') {
                toast.error(errorMessage);
            } else {
                // Fallback para objetos u otros tipos
                toast.error('Error al guardar la compra');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Fila 1: Proveedor y Producto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Proveedor */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Proveedor *
                    </label>
                    <select
                        {...register('providerId')}
                        value={selectedProviderId}
                        onChange={(e) => handleProviderChange(e.target.value)}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Seleccione un proveedor...</option>
                        {providers.map((provider) => (
                            <option key={provider.id} value={provider.id}>
                                {provider.name}
                            </option>
                        ))}
                    </select>
                    {errors.providerId && (
                        <p className="mt-0.5 text-xs text-red-600">{errors.providerId.message}</p>
                    )}
                </div>

                {/* Producto */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Producto / Servicio *
                    </label>
                    <select
                        {...register('productId')}
                        disabled={!selectedProviderId}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                    >
                        <option value="">
                            {!selectedProviderId 
                                ? 'Primero seleccione un proveedor...' 
                                : filteredProducts.length === 0
                                    ? 'No hay productos para este proveedor'
                                    : 'Seleccione un producto...'}
                        </option>
                        {filteredProducts.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.name} - {formatCurrency(product.cost)}
                            </option>
                        ))}
                    </select>
                    {errors.productId && (
                        <p className="mt-0.5 text-xs text-red-600">{errors.productId.message}</p>
                    )}
                </div>
            </div>

            {/* Fila 2: Fecha, Estado, Factura */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Fecha */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha de Compra
                    </label>
                    <DatePicker
                        selected={selectedDate}
                        onChange={(date) => setSelectedDate(date)}
                        dateFormat="dd/MM/yyyy"
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholderText="Seleccione una fecha"
                    />
                </div>

                {/* Estado */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Estado *
                    </label>
                    <select
                        {...register('state')}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="CREADO">Creado</option>
                        <option value="EN_PROCESO">En Proceso</option>
                        <option value="OBSERVADO">Observado</option>
                        <option value="FINALIZADO">Finalizado</option>
                    </select>
                    {errors.state && (
                        <p className="mt-0.5 text-xs text-red-600">{errors.state.message}</p>
                    )}
                </div>

                {/* Factura */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        N° Factura
                    </label>
                    <input
                        type="text"
                        {...register('invoiceNumber')}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="Ej: F-12345"
                    />
                </div>
            </div>

            {/* Fila 3: Valores Monetarios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Valor Neto */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Valor Neto *
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('netValue', { valueAsNumber: true })}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="0.00"
                    />
                    {errors.netValue && (
                        <p className="mt-0.5 text-xs text-red-600">{errors.netValue.message}</p>
                    )}
                </div>

                {/* IVA */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        IVA
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('iva', { valueAsNumber: true })}
                        className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="0.00"
                    />
                    {errors.iva && (
                        <p className="mt-0.5 text-xs text-red-600">{errors.iva.message}</p>
                    )}
                </div>

                {/* Valor Bruto (calculado) */}
                <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Valor Bruto (calculado)
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('grossValue', { valueAsNumber: true })}
                        readOnly
                        className="block w-full rounded-md border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-600 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    />
                </div>
            </div>

            {/* Fila 4: Notas */}
            <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notas
                </label>
                <textarea
                    {...register('notes')}
                    rows={2}
                    className="block w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    placeholder="Notas adicionales..."
                />
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar Compra' : 'Crear Compra'}
                </button>
            </div>
        </form>
    );
}
