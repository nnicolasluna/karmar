'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

// Schema definition
const purchaseSchema = z.object({
    typePurchaseId: z.string().min(1, 'El proveedor/tipo es requerido'),
    purchaseOrderDate: z.string().min(1, 'La fecha es requerida'),
    netValue: z.number().min(0, 'El valor debe ser mayor o igual a 0'),
    iva: z.number().min(0, 'El IVA debe ser mayor o igual a 0'),
    grossValue: z.number().min(0, 'El valor bruto debe ser mayor o igual a 0'),
    notes: z.string().optional(),
    clientId: z.string().optional(),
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
    const [providers, setProviders] = useState<any[]>([]); // This should be loaded from API

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<PurchaseFormData>({
        resolver: zodResolver(purchaseSchema),
        defaultValues: {
            purchaseOrderDate: new Date().toISOString().split('T')[0],
            netValue: 0,
            iva: 0,
            grossValue: 0,
            ...initialData,
        },
    });

    // Watch values to auto-calculate gross value
    const netValue = watch('netValue');
    const iva = watch('iva');

    useEffect(() => {
        const gross = (Number(netValue) || 0) + (Number(iva) || 0);
        setValue('grossValue', gross);
    }, [netValue, iva, setValue]);

    const onSubmit = async (data: PurchaseFormData) => {
        setIsSubmitting(true);
        try {
            const url = initialData
                ? `${process.env.NEXT_PUBLIC_API_URL}/workings/purchases/${initialData.id}`
                : `${process.env.NEXT_PUBLIC_API_URL}/workings/purchases`;

            const method = initialData ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    workingId,
                    // Ensure numbers are sent as numbers
                    netValue: Number(data.netValue),
                    iva: Number(data.iva),
                    grossValue: Number(data.grossValue),
                }),
            });

            if (!response.ok) throw new Error('Error al guardar la compra');

            toast.success(initialData ? 'Compra actualizada' : 'Compra creada');
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error('Error al guardar la compra');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Provider/Type Purchase Selection - Placeholder for now */}
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Proveedor / Tipo de Compra
                    </label>
                    <select
                        {...register('typePurchaseId')}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Seleccione un proveedor...</option>
                        {/* TODO: Populate with real data */}
                        <option value="1">Proveedor Ejemplo 1</option>
                        <option value="2">Proveedor Ejemplo 2</option>
                    </select>
                    {errors.typePurchaseId && (
                        <p className="mt-1 text-sm text-red-600">{errors.typePurchaseId.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Fecha
                    </label>
                    <input
                        type="date"
                        {...register('purchaseOrderDate')}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                    {errors.purchaseOrderDate && (
                        <p className="mt-1 text-sm text-red-600">{errors.purchaseOrderDate.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Valor Neto
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('netValue', { valueAsNumber: true })}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                    {errors.netValue && (
                        <p className="mt-1 text-sm text-red-600">{errors.netValue.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        IVA
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('iva', { valueAsNumber: true })}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                    {errors.iva && (
                        <p className="mt-1 text-sm text-red-600">{errors.iva.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Valor Bruto (Calculado)
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        readOnly
                        {...register('grossValue', { valueAsNumber: true })}
                        className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-600 dark:text-gray-300"
                    />
                </div>

                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Notas
                    </label>
                    <textarea
                        {...register('notes')}
                        rows={3}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar' : 'Crear'}
                </button>
            </div>
        </form>
    );
}
