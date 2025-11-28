'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import apiClient from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const purchaseSchema = z.object({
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
    const [products, setProducts] = useState<any[]>([]);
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
        defaultValues: initialData || {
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
        const fetchProducts = async () => {
            try {
                const { data } = await apiClient.get('/products');
                setProducts(data);
            } catch (error) {
                console.error('Error fetching products:', error);
                toast.error('Error al cargar productos');
            }
        };
        fetchProducts();
    }, []);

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

            const payload = {
                workingId: Number(workingId),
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
                await apiClient.patch(`/workings/purchases/${initialData.id}`, payload);
                toast.success('Compra actualizada exitosamente');
            } else {
                await apiClient.post('/workings/purchases', payload);
                toast.success('Compra creada exitosamente');
            }

            onSuccess();
        } catch (error: any) {
            console.error('Error:', error);
            const errorMessage = error.response?.data?.message;
            if (Array.isArray(errorMessage)) {
                errorMessage.forEach((msg: string) => toast.error(msg));
            } else {
                toast.error(errorMessage || 'Error al guardar la compra');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
                {/* Producto - Full width */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Producto / Servicio *
                    </label>
                    <select
                        {...register('productId')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Seleccione un producto...</option>
                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.name} - {formatCurrency(product.cost)}
                            </option>
                        ))}
                    </select>
                    {errors.productId && (
                        <p className="mt-1 text-sm text-red-600">{errors.productId.message}</p>
                    )}
                </div>

                {/* Fecha */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha de Compra
                    </label>
                    <DatePicker
                        selected={selectedDate}
                        onChange={(date) => setSelectedDate(date)}
                        dateFormat="dd/MM/yyyy"
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholderText="Seleccione una fecha"
                    />
                </div>

                {/* Estado */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Estado *
                    </label>
                    <select
                        {...register('state')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="CREADO">Creado</option>
                        <option value="EN_PROCESO">En Proceso</option>
                        <option value="OBSERVADO">Observado</option>
                        <option value="FINALIZADO">Finalizado</option>
                    </select>
                    {errors.state && (
                        <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                    )}
                </div>

                {/* Factura */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Número de Factura
                    </label>
                    <input
                        type="text"
                        {...register('invoiceNumber')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="Ej: F-12345"
                    />
                </div>



                {/* Valor Neto */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Valor Neto *
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('netValue', { valueAsNumber: true })}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="0.00"
                    />
                    {errors.netValue && (
                        <p className="mt-1 text-sm text-red-600">{errors.netValue.message}</p>
                    )}
                </div>

                {/* IVA */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        IVA
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('iva', { valueAsNumber: true })}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="0.00"
                    />
                    {errors.iva && (
                        <p className="mt-1 text-sm text-red-600">{errors.iva.message}</p>
                    )}
                </div>

                {/* Valor Bruto (calculado) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Valor Bruto (calculado)
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('grossValue', { valueAsNumber: true })}
                        readOnly
                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-gray-600 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    />
                </div>

                {/* Notas - Full width */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Notas
                    </label>
                    <textarea
                        {...register('notes')}
                        rows={2}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="Notas adicionales..."
                    />
                </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar Compra' : 'Crear Compra'}
                </button>
            </div>
        </form>
    );
}
