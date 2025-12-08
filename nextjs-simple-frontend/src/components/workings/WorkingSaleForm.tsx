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

const saleSchema = z.object({
    serviceId: z.string().min(1, 'Servicio es requerido'),
    type: z.string().min(1, 'Tipo es requerido'),
    category: z.string().min(1, 'Categoría es requerida'),
    netValue: z.number().min(0, 'Valor neto debe ser mayor o igual a 0'),
    iva: z.number().min(0, 'IVA debe ser mayor o igual a 0'),
    grossValue: z.number().min(0),
    state: z.string().min(1, 'Estado es requerido'),
    notes: z.string().optional(),
    saleOrderDate: z.date().optional(),
    receptionDate: z.date().optional(),
    operationDate: z.date().optional(),
    storage: z.string().optional(),
});

type SaleFormData = z.infer<typeof saleSchema>;

interface WorkingSaleFormProps {
    workingId: string;
    initialData?: any;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function WorkingSaleForm({
    workingId,
    initialData,
    onSuccess,
    onCancel,
}: WorkingSaleFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [services, setServices] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(
        initialData?.saleOrderDate ? new Date(initialData.saleOrderDate) : new Date()
    );
    const [receptionDate, setReceptionDate] = useState<Date | null>(
        initialData?.receptionDate ? new Date(initialData.receptionDate) : null
    );
    const [operationDate, setOperationDate] = useState<Date | null>(
        initialData?.operationDate ? new Date(initialData.operationDate) : null
    );
    const [storage, setStorage] = useState<string>(initialData?.storage || '');

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<SaleFormData>({
        resolver: zodResolver(saleSchema),
        defaultValues: initialData || {
            serviceId: '',
            type: 'Service',
            category: 'General',
            netValue: 0,
            iva: 0,
            grossValue: 0,
            state: 'CREADO',
            notes: '',
            storage: '',
        },
    });

    // Calculate storage when dates change
    useEffect(() => {
        if (receptionDate && operationDate) {
            const diffTime = operationDate.getTime() - receptionDate.getTime();
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            const storageValue = `${diffDays} días`;
            setStorage(storageValue);
            setValue('storage', storageValue);
        } else {
            setStorage('');
            setValue('storage', '');
        }
    }, [receptionDate, operationDate, setValue]);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const { data } = await apiClient.get('/services');
                setServices(data);
            } catch (error) {
                console.error('Error fetching services:', error);
                toast.error('Error al cargar servicios');
            }
        };
        fetchServices();
    }, []);

    // Auto-calculate grossValue when netValue or iva changes
    const netValue = watch('netValue');
    const iva = watch('iva');

    useEffect(() => {
        const gross = Number(netValue || 0) + Number(iva || 0);
        setValue('grossValue', gross);
    }, [netValue, iva, setValue]);

    const onSubmit = async (data: SaleFormData) => {
        try {
            setIsSubmitting(true);

            const payload = {
                serviceId: Number(data.serviceId),
                type: data.type,
                category: data.category,
                netValue: Number(data.netValue),
                iva: Number(data.iva),
                grossValue: Number(data.grossValue),
                state: data.state,
                notes: data.notes || '',
                saleOrderDate: selectedDate?.toISOString() || new Date().toISOString(),
                receptionDate: receptionDate?.toISOString() || null,
                operationDate: operationDate?.toISOString() || null,
                storage: data.storage || null,
                clientId: null,
            };

            if (initialData) {
                // Update - don't send workingId
                await apiClient.patch(`/workings/sales/${initialData.id}`, payload);
                toast.success('Venta actualizada exitosamente');
            } else {
                // Create - include workingId
                const createPayload = {
                    ...payload,
                    workingId: Number(workingId),
                };
                await apiClient.post('/workings/sales', createPayload);
                toast.success('Venta creada exitosamente');
            }

            onSuccess();
        } catch (error: any) {
            console.error('Error:', error);
            const errorMessage = error.response?.data?.message;
            if (Array.isArray(errorMessage)) {
                errorMessage.forEach((msg: string) => toast.error(msg));
            } else {
                toast.error(errorMessage || 'Error al guardar la venta');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                {/* Servicio - Full width */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Servicio *
                    </label>
                    <select
                        {...register('serviceId')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Seleccione un servicio...</option>
                        {services.map((service) => (
                            <option key={service.id} value={service.id}>
                                {service.name} - {formatCurrency(service.cost)}
                            </option>
                        ))}
                    </select>
                    {errors.serviceId && (
                        <p className="mt-1 text-sm text-red-600">{errors.serviceId.message}</p>
                    )}
                </div>

                {/* Fecha */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha de Venta
                    </label>
                    <DatePicker
                        selected={selectedDate}
                        onChange={(date) => setSelectedDate(date)}
                        dateFormat="dd/MM/yyyy"
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholderText="Seleccione una fecha"
                    />
                </div>

                {/* Fecha de Recepción */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha de Recepción
                    </label>
                    <DatePicker
                        selected={receptionDate}
                        onChange={(date) => setReceptionDate(date)}
                        dateFormat="dd/MM/yyyy"
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholderText="Seleccione fecha"
                        isClearable
                    />
                </div>

                {/* Fecha de Operación */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha de Operación
                    </label>
                    <DatePicker
                        selected={operationDate}
                        onChange={(date) => setOperationDate(date)}
                        dateFormat="dd/MM/yyyy"
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholderText="Seleccione fecha"
                        isClearable
                    />
                </div>

                {/* Almacenamiento (calculado) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Almacenamiento (calculado)
                    </label>
                    <input
                        type="text"
                        value={storage}
                        readOnly
                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-gray-600 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        placeholder="Se calcula automáticamente"
                    />
                </div>

                {/* Tipo */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Tipo *
                    </label>
                    <select
                        {...register('type')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="Service">Servicio</option>
                        <option value="Product">Producto</option>
                        <option value="Mixed">Mixto</option>
                    </select>
                    {errors.type && (
                        <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
                    )}
                </div>

                {/* Categoría */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Categoría *
                    </label>
                    <select
                        {...register('category')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="Initial">Inicial</option>
                        <option value="General">General</option>
                        <option value="Additional">Adicional</option>
                        <option value="Special">Especial</option>
                    </select>
                    {errors.category && (
                        <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                    )}
                </div>

                {/* Estado */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Estado *
                    </label>
                    <select
                        {...register('state')}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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

                {/* Empty slot for grid alignment */}
                <div></div>

                {/* Valor Neto */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Valor Neto *
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('netValue', { valueAsNumber: true })}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-gray-600 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    />
                </div>

                {/* Notas - Full width */}
                <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Notas
                    </label>
                    <textarea
                        {...register('notes')}
                        rows={3}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        placeholder="Notas adicionales..."
                    />
                </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
                >
                    {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar Venta' : 'Crear Venta'}
                </button>
            </div>
        </form>
    );
}
