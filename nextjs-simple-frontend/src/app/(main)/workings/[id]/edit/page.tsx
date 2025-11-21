'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HiArrowLeft, HiSave } from 'react-icons/hi';
import { toast } from 'sonner';
import { workingsService } from '@/services/workings.service';
import { clientsService } from '@/services/clients.service';
import { catalogsService } from '@/services/catalogs.service';
import type { Working } from '@/types/working';

export default function EditWorkingPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [clients, setClients] = useState<any[]>([]);
    const [consignees, setConsignees] = useState<any[]>([]);
    const [containerTypes, setContainerTypes] = useState<any[]>([]);
    const [charges, setCharges] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        ship: '',
        turn: '',
        blBooking: '',
        operationDate: '',
        clientId: '',
        consigneeId: '',
        containerTypeId: '',
        chargeId: '',
    });

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            const [workingData, clientsData, consigneesData, containerTypesData, chargesData] = await Promise.all([
                workingsService.getById(id),
                clientsService.getAll(),
                catalogsService.getConsignees(),
                catalogsService.getContainerTypes(),
                catalogsService.getCharges(),
            ]);

            setClients(clientsData);
            setConsignees(consigneesData);
            setContainerTypes(containerTypesData);
            setCharges(chargesData);

            // Populate form with existing data
            setFormData({
                ship: workingData.ship || '',
                turn: workingData.turn || '',
                blBooking: workingData.blBooking || '',
                operationDate: workingData.operationDate || '',
                clientId: workingData.clientId || '',
                consigneeId: workingData.consigneeId || '',
                containerTypeId: workingData.containerTypeId || '',
                chargeId: workingData.chargeId || '',
            });
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Error al cargar datos');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const dataToSend = {
                ship: formData.ship,
                turn: formData.turn || undefined,
                blBooking: formData.blBooking || undefined,
                operationDate: formData.operationDate || undefined,
                clientId: formData.clientId ? Number(formData.clientId) : undefined,
                consigneeId: formData.consigneeId ? Number(formData.consigneeId) : undefined,
                containerTypeId: formData.containerTypeId ? Number(formData.containerTypeId) : undefined,
                chargeId: formData.chargeId ? Number(formData.chargeId) : undefined,
            };

            await workingsService.update(id, dataToSend);
            toast.success('Working actualizado exitosamente');
            router.push('/workings');
        } catch (error: any) {
            console.error('Error:', error);
            const errorMessage = error.response?.data?.message || 'Error al actualizar el working';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al actualizar el working');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
                    Editar Working
                </h1>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Información Básica */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Información Básica
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Nave *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.ship}
                                    onChange={(e) => setFormData({ ...formData, ship: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Turno
                                </label>
                                <input
                                    type="text"
                                    value={formData.turn}
                                    onChange={(e) => setFormData({ ...formData, turn: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    BL/Booking
                                </label>
                                <input
                                    type="text"
                                    value={formData.blBooking}
                                    onChange={(e) => setFormData({ ...formData, blBooking: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Fechas */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Fechas
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Fecha de Operación
                                </label>
                                <input
                                    type="date"
                                    value={formData.operationDate}
                                    onChange={(e) => setFormData({ ...formData, operationDate: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Relaciones */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Información Adicional
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Cliente
                                </label>
                                <select
                                    value={formData.clientId}
                                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar cliente...</option>
                                    {clients.map((client) => (
                                        <option key={client.id} value={client.id}>
                                            {client.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Consignatario
                                </label>
                                <select
                                    value={formData.consigneeId}
                                    onChange={(e) => setFormData({ ...formData, consigneeId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar consignatario...</option>
                                    {consignees.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Tipo de Contenedor
                                </label>
                                <select
                                    value={formData.containerTypeId}
                                    onChange={(e) => setFormData({ ...formData, containerTypeId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar tipo...</option>
                                    {containerTypes.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Cargo
                                </label>
                                <select
                                    value={formData.chargeId}
                                    onChange={(e) => setFormData({ ...formData, chargeId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar cargo...</option>
                                    {charges.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Botones */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                        >
                            <HiSave className="h-5 w-5" />
                            <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
