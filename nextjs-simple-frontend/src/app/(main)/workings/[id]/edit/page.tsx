'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HiArrowLeft, HiSave } from 'react-icons/hi';
import { toast } from 'sonner';
import { workingsService } from '@/services/workings.service';
import { clientsService } from '@/services/clients.service';
import { consigneesService } from '@/services/consignees.service';
import { catalogsService } from '@/services/catalogs.service';
import { containerTypesService } from '@/services/container-types.service';
import { chargesService } from '@/services/charges.service';
import type { Working } from '@/types/working';

export default function EditWorkingPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [clients, setClients] = useState<any[]>([]);
    const [consignees, setConsignees] = useState<any[]>([]);
    const [services, setServices] = useState<any[]>([]);
    const [containerTypes, setContainerTypes] = useState<any[]>([]);
    const [charges, setCharges] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        workingNumber: '',
        ship: '',
        turn: '',
        blBooking: '',
        destiny: '',
        operationDate: '',
        receptionDate: '',
        clientId: '',
        consigneeId: '',
        serviceId: '',
        containerTypeId: '',
        chargeId: '',
        quantity: '',
        weight: '',
        brandContainer: '',
        storage: '',
        state: '',
    });

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            const [workingData, clientsData, consigneesData, servicesData, containerTypesData, chargesData] = await Promise.all([
                workingsService.getById(id),
                clientsService.getAll(),
                consigneesService.getAll(),
                catalogsService.getServices(),
                containerTypesService.getAll(),
                chargesService.findAll(),
            ]);

            setClients(clientsData);
            setConsignees(consigneesData);
            setServices(servicesData);
            setContainerTypes(containerTypesData);
            setCharges(chargesData);

            // Populate form with existing data
            setFormData({
                workingNumber: workingData.workingNumber || '',
                ship: workingData.ship || '',
                turn: workingData.turn || '',
                blBooking: workingData.blBooking || '',
                destiny: workingData.destiny || '',
                operationDate: workingData.operationDate ? new Date(workingData.operationDate).toISOString().split('T')[0] : '',
                receptionDate: workingData.receptionDate ? new Date(workingData.receptionDate).toISOString().split('T')[0] : '',
                clientId: workingData.clientId || '',
                consigneeId: workingData.consigneeId || '',
                serviceId: workingData.serviceId || '',
                containerTypeId: workingData.containerTypeId || '',
                chargeId: workingData.chargeId || '',
                quantity: workingData.quantity?.toString() || '',
                weight: workingData.weight?.toString() || '',
                brandContainer: workingData.brandContainer || '',
                storage: workingData.storage || '',
                state: workingData.state || '',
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
                workingNumber: formData.workingNumber || undefined,
                ship: formData.ship,
                turn: formData.turn || undefined,
                blBooking: formData.blBooking || undefined,
                destiny: formData.destiny || undefined,
                operationDate: formData.operationDate || undefined,
                receptionDate: formData.receptionDate || undefined,
                clientId: formData.clientId ? Number(formData.clientId) : undefined,
                consigneeId: formData.consigneeId ? Number(formData.consigneeId) : undefined,
                serviceId: formData.serviceId ? Number(formData.serviceId) : undefined,
                containerTypeId: formData.containerTypeId ? Number(formData.containerTypeId) : undefined,
                chargeId: formData.chargeId ? Number(formData.chargeId) : undefined,
                quantity: formData.quantity ? Number(formData.quantity) : undefined,
                weight: formData.weight ? Number(formData.weight) : undefined,
                brandContainer: formData.brandContainer || undefined,
                storage: formData.storage || undefined,
                state: formData.state || undefined,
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
                                    Número de Working
                                </label>
                                <input
                                    type="text"
                                    value={formData.workingNumber}
                                    onChange={(e) => setFormData({ ...formData, workingNumber: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    placeholder="Ej: WRK-2024-001"
                                />
                            </div>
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
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Destino
                                </label>
                                <input
                                    type="text"
                                    value={formData.destiny}
                                    onChange={(e) => setFormData({ ...formData, destiny: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Estado
                                </label>
                                <select
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar estado...</option>
                                    <option value="CREADO">Creado</option>
                                    <option value="EN_PROCESO">En Proceso</option>
                                    <option value="OBSERVADO">Observado</option>
                                    <option value="FINALIZADO">Finalizado</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Contenedor */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Información del Contenedor
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                                    Marca de Contenedor
                                </label>
                                <input
                                    type="text"
                                    value={formData.brandContainer}
                                    onChange={(e) => setFormData({ ...formData, brandContainer: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Cantidad
                                </label>
                                <input
                                    type="number"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Peso
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.weight}
                                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Almacenamiento
                                </label>
                                <input
                                    type="text"
                                    value={formData.storage}
                                    onChange={(e) => setFormData({ ...formData, storage: e.target.value })}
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
                                    Fecha de Recepción
                                </label>
                                <input
                                    type="date"
                                    value={formData.receptionDate}
                                    onChange={(e) => setFormData({ ...formData, receptionDate: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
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
                                    Servicio
                                </label>
                                <select
                                    value={formData.serviceId}
                                    onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar servicio...</option>
                                    {services.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Carga
                                </label>
                                <select
                                    value={formData.chargeId}
                                    onChange={(e) => setFormData({ ...formData, chargeId: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Seleccionar carga...</option>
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
