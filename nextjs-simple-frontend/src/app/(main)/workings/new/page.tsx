'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HiArrowLeft, HiSave, HiPlus, HiTrash, HiPencil, HiCube, HiScale, HiClock, HiCurrencyDollar } from 'react-icons/hi';
import { toast } from 'sonner';
import { workingsService } from '@/services/workings.service';
import { clientsService } from '@/services/clients.service';
import { consigneesService } from '@/services/consignees.service';
import { servicesService } from '@/services/services.service';
import { containerTypesService } from '@/services/container-types.service';
import { chargesService } from '@/services/charges.service';

interface ServiceSale {
    id: string;
    name: string;
    cost: number;
    description: string;
    weight: number;
    turn: string;
    quantity: number;
    brandContainer: string;
    receptionDate: string;
    operationDate: string;
    storage: string;
    containerTypeId: string;
    chargeId: string;
    notes: string;
    // Campos de venta
    type: string;
    category: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state: string;
    saleNotes: string;
}

export default function NewWorkingPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState<any[]>([]);
    const [consignees, setConsignees] = useState<any[]>([]);
    const [containerTypes, setContainerTypes] = useState<any[]>([]);
    const [charges, setCharges] = useState<any[]>([]);
    const [services, setServices] = useState<any[]>([]);
    const [servicesList, setServicesList] = useState<ServiceSale[]>([]);
    const [editingServiceIndex, setEditingServiceIndex] = useState<number | null>(null);
    const [showServiceForm, setShowServiceForm] = useState(false);

    const [formData, setFormData] = useState({
        workingNumber: '',
        ship: '',
        clientId: '',
        consigneeId: '',
        destiny: '',
        blBooking: '',
        state: 'CREADO',
    });

    const [currentService, setCurrentService] = useState<ServiceSale>({
        id: Math.random().toString(),
        name: '',
        cost: 0,
        description: '',
        weight: 0,
        turn: '',
        quantity: 1,
        brandContainer: '',
        receptionDate: new Date().toISOString().split('T')[0],
        operationDate: '',
        storage: '',
        containerTypeId: '',
        chargeId: '',
        notes: '',
        // Campos de venta
        type: 'Service',
        category: 'General',
        netValue: 0,
        iva: 0,
        grossValue: 0,
        state: 'CREADO',
        saleNotes: '',
    });

    useEffect(() => {
        loadCatalogs();
    }, []);

    useEffect(() => {
        const gross = Number(currentService.netValue || 0) + Number(currentService.iva || 0);
        setCurrentService((prev) => ({ ...prev, grossValue: gross }));
    }, [currentService.netValue, currentService.iva]);

    const loadCatalogs = async () => {
        try {
            const [clientsData, consigneesData, containerTypesData, chargesData, servicesData] = await Promise.all([
                clientsService.getAll(),
                consigneesService.getAll(),
                containerTypesService.getAll(),
                chargesService.findAll(),
                servicesService.getAll(),
            ]);

            setClients(clientsData);
            setConsignees(consigneesData);
            setContainerTypes(containerTypesData);
            setCharges(chargesData);
            setServices(servicesData);
        } catch (error) {
            console.error('Error loading catalogs:', error);
            toast.error('Error al cargar catálogos');
        }
    };

    const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const serviceId = e.target.value;
        const selectedService = services.find((s) => s.id.toString() === serviceId);

        if (selectedService) {
            setCurrentService({
                ...currentService,
                id: selectedService.id, // Use catalog ID
                name: selectedService.name,
                description: selectedService.description || '',
                // Reset operational fields as they are specific to the working
                cost: 0,
                netValue: 0,
            });
        } else {
             setCurrentService({
                ...currentService,
                id: Math.random().toString(),
                name: '',
                description: '',
                netValue: 0,
            });
        }
    };

    const addOrUpdateService = () => {
        if (!currentService.name.trim()) {
            toast.error('El nombre del servicio es requerido');
            return;
        }
        if (currentService.netValue <= 0) {
            toast.error('El valor neto debe ser mayor a 0');
            return;
        }

        if (editingServiceIndex !== null) {
            const updated = [...servicesList];
            updated[editingServiceIndex] = currentService;
            setServicesList(updated);
            toast.success('Servicio actualizado');
        } else {
            setServicesList([...servicesList, currentService]);
            toast.success('Servicio agregado');
        }

        // Reset form and hide
        resetServiceForm();
        setShowServiceForm(false);
    };

    const cancelServiceForm = () => {
        resetServiceForm();
        setShowServiceForm(false);
    };

    const resetServiceForm = () => {
        setCurrentService({
            id: Math.random().toString(),
            name: '',
            cost: 0,
            description: '',
            weight: 0,
            turn: '',
            quantity: 1,
            brandContainer: '',
            receptionDate: new Date().toISOString().split('T')[0],
            operationDate: '',
            storage: '',
            containerTypeId: '',
            chargeId: '',
            notes: '',
            type: 'Service',
            category: 'General',
            netValue: 0,
            iva: 0,
            grossValue: 0,
            state: 'CREADO',
            saleNotes: '',
        });
        setEditingServiceIndex(null);
    };

    const editService = (index: number) => {
        setCurrentService(servicesList[index]);
        setEditingServiceIndex(index);
        setShowServiceForm(true);
    };

    const removeService = (index: number) => {
        setServicesList(servicesList.filter((_, i) => i !== index));
        toast.success('Servicio eliminado');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Auto-save pending service if form is being edited
        if (showServiceForm && currentService.name.trim() && currentService.netValue > 0) {
            console.log('Auto-saving pending service before submit');
            if (editingServiceIndex !== null) {
                const updated = [...servicesList];
                updated[editingServiceIndex] = currentService;
                setServicesList(updated);
            } else {
                setServicesList([...servicesList, currentService]);
            }
            // Reset and hide form
            resetServiceForm();
            setShowServiceForm(false);
            // Wait a tick for state to update
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        if (servicesList.length === 0) {
            toast.error('Debe agregar al menos un servicio');
            return;
        }

        setLoading(true);

        try {
            // The first service is the Main Working Service
            const mainServiceData = servicesList[0];

            // Construct payload for Working creation
            const workingPayload: any = {
                workingNumber: formData.workingNumber || undefined,
                ship: formData.ship || undefined,
                clientId: formData.clientId ? Number(formData.clientId) : undefined,
                consigneeId: formData.consigneeId ? Number(formData.consigneeId) : undefined,
                destiny: formData.destiny || undefined,
                blBooking: formData.blBooking || undefined,
                state: formData.state || 'CREADO',
                
                // Nested WorkingService data
                workingService: {
                    serviceId: Number(mainServiceData.id), // Catalog Service ID
                    cost: mainServiceData.cost || mainServiceData.netValue,
                    weight: mainServiceData.weight || undefined,
                    turn: mainServiceData.turn || undefined,
                    quantity: mainServiceData.quantity || undefined,
                    brandContainer: mainServiceData.brandContainer || undefined,
                    receptionDate: mainServiceData.receptionDate || undefined,
                    operationDate: mainServiceData.operationDate || undefined,
                    storage: mainServiceData.storage || undefined,
                    containerTypeId: mainServiceData.containerTypeId ? Number(mainServiceData.containerTypeId) : undefined,
                    chargeId: mainServiceData.chargeId ? Number(mainServiceData.chargeId) : undefined,
                    notes: mainServiceData.notes || undefined,
                }
            };

            const createdWorking = await workingsService.create(workingPayload);

            // Create additional sales for other services (index 1+)
            for (let i = 1; i < servicesList.length; i++) {
                const saleData = servicesList[i];

                await workingsService.createSale({
                    workingId: Number(createdWorking.id),
                    serviceId: Number(saleData.id), // Catalog Service ID
                    type: saleData.type,
                    category: saleData.category,
                    netValue: saleData.netValue,
                    iva: saleData.iva,
                    grossValue: saleData.grossValue,
                    state: saleData.state,
                    notes: saleData.saleNotes || `Servicio adicional: ${saleData.name}`,
                    saleOrderDate: saleData.receptionDate || new Date().toISOString(),
                    clientId: formData.clientId ? Number(formData.clientId) : undefined,
                });
            }

            toast.success('Working creado exitosamente');
            router.push('/workings');
        } catch (error: any) {
            console.error('Error:', error);
            const errorMessage = error.response?.data?.message || 'Error al crear el working';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al crear el working');
        } finally {
            setLoading(false);
        }
    };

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
                    Nuevo Working
                </h1>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Información Básica del Working */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Información del Working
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
                                    Estado
                                </label>
                                <select
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="CREADO">Creado</option>
                                    <option value="EN_PROCESO">En Proceso</option>
                                    <option value="OBSERVADO">Observado</option>
                                    <option value="FINALIZADO">Finalizado</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Servicios/Ventas */}
                    <div className="border-t border-gray-200 pt-6 dark:border-gray-700">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Servicios / Ventas {servicesList.length > 0 && `(${servicesList.length})`}
                        </h2>

                        {/* Lista de servicios agregados */}
                        {servicesList.length > 0 && (
                            <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {servicesList.map((service, index) => (
                                    <div
                                        key={service.id}
                                        className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:border-blue-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-700"
                                    >
                                        {/* Header del Card */}
                                        <div className="border-b border-gray-100 bg-gray-50/50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h4 className="font-semibold text-gray-900 dark:text-white">
                                                        {service.name}
                                                    </h4>
                                                    <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${service.type === 'Service'
                                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                            : service.type === 'Product'
                                                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                                                                : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                                        }`}>
                                                        {service.type === 'Service' ? 'Servicio' : service.type === 'Product' ? 'Producto' : 'Mixto'}
                                                    </span>
                                                </div>
                                                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                                    <button
                                                        type="button"
                                                        onClick={() => editService(index)}
                                                        className="rounded p-1.5 text-gray-500 hover:bg-blue-50 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-blue-900/20 dark:hover:text-blue-400"
                                                        title="Editar"
                                                    >
                                                        <HiPencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeService(index)}
                                                        className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                                                        title="Eliminar"
                                                    >
                                                        <HiTrash className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Body del Card */}
                                        <div className="space-y-3 p-4">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                                                        <HiCube className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-500">Cantidad</p>
                                                        <p className="font-medium">{service.quantity}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                                                        <HiScale className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-500">Peso</p>
                                                        <p className="font-medium">{service.weight} kg</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                                                        <HiClock className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-500">Turno</p>
                                                        <p className="font-medium">{service.turn || '-'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                                                        <HiCurrencyDollar className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-500">Valor Neto</p>
                                                        <p className="font-medium text-green-600 dark:text-green-400">
                                                            ${service.netValue}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {(service.containerTypeId || service.brandContainer) && (
                                                <div className="mt-3 rounded-lg bg-gray-50 p-2 text-xs text-gray-600 dark:bg-gray-700/50 dark:text-gray-400">
                                                    <span className="font-medium">Contenedor:</span>{' '}
                                                    {containerTypes.find(c => c.id === service.containerTypeId)?.name || 'N/A'}
                                                    {service.brandContainer && ` - ${service.brandContainer}`}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Button to show/hide service form */}
                        {!showServiceForm && (
                            <div className="mb-4">
                                <button
                                    type="button"
                                    onClick={() => setShowServiceForm(true)}
                                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                                >
                                    <HiPlus className="h-5 w-5" />
                                    <span>Nuevo Servicio/Venta</span>
                                </button>
                            </div>
                        )}

                        {/* Formulario para agregar/editar servicio - Collapsible */}
                        {showServiceForm && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
                                <h3 className="mb-4 font-medium text-gray-900 dark:text-white">
                                    {editingServiceIndex !== null ? 'Editar Servicio' : 'Agregar Nuevo Servicio/Venta'}
                                </h3>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {/* Información del Servicio */}
                                    <div className="lg:col-span-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Nombre del Servicio *
                                            </label>
                                            <select
                                                value={services.find(s => s.name === currentService.name)?.id || ''}
                                                onChange={handleServiceChange}
                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            >
                                                <option value="">Seleccionar servicio...</option>
                                                {services.map((service) => (
                                                    <option key={service.id} value={service.id}>
                                                        {service.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Descripción
                                            </label>
                                            <div className="flex min-h-[38px] w-full items-center rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                {currentService.description || 'Sin descripción'}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Cantidad
                                        </label>
                                        <input
                                            type="number"
                                            value={currentService.quantity}
                                            onChange={(e) => setCurrentService({ ...currentService, quantity: Number(e.target.value) })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Peso (kg)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={currentService.weight}
                                            onChange={(e) => setCurrentService({ ...currentService, weight: Number(e.target.value) })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Turno
                                        </label>
                                        <input
                                            type="text"
                                            value={currentService.turn}
                                            onChange={(e) => setCurrentService({ ...currentService, turn: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Tipo de Contenedor
                                        </label>
                                        <select
                                            value={currentService.containerTypeId}
                                            onChange={(e) => setCurrentService({ ...currentService, containerTypeId: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value="">Seleccionar...</option>
                                            {containerTypes.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Marca Contenedor
                                        </label>
                                        <input
                                            type="text"
                                            value={currentService.brandContainer}
                                            onChange={(e) => setCurrentService({ ...currentService, brandContainer: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fecha Recepción
                                        </label>
                                        <input
                                            type="date"
                                            value={currentService.receptionDate}
                                            onChange={(e) => setCurrentService({ ...currentService, receptionDate: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fecha Operación
                                        </label>
                                        <input
                                            type="date"
                                            value={currentService.operationDate}
                                            onChange={(e) => setCurrentService({ ...currentService, operationDate: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Almacenamiento
                                        </label>
                                        <input
                                            type="text"
                                            value={currentService.storage}
                                            onChange={(e) => setCurrentService({ ...currentService, storage: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Carga
                                        </label>
                                        <select
                                            value={currentService.chargeId}
                                            onChange={(e) => setCurrentService({ ...currentService, chargeId: e.target.value })}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value="">Seleccionar...</option>
                                            {charges.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Notas
                                        </label>
                                        <textarea
                                            value={currentService.notes}
                                            onChange={(e) => setCurrentService({ ...currentService, notes: e.target.value })}
                                            rows={1}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Notas del servicio..."
                                        />
                                    </div>

                                    {/* Campos de Venta */}
                                    <div className="lg:col-span-3 border-t border-gray-200 pt-4 mt-2 dark:border-gray-700">
                                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Detalles de Venta</h4>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Tipo *
                                                </label>
                                                <select
                                                    value={currentService.type}
                                                    onChange={(e) => setCurrentService({ ...currentService, type: e.target.value })}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                >
                                                    <option value="Service">Servicio</option>
                                                    <option value="Product">Producto</option>
                                                    <option value="Mixed">Mixto</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Categoría *
                                                </label>
                                                <select
                                                    value={currentService.category}
                                                    onChange={(e) => setCurrentService({ ...currentService, category: e.target.value })}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                >
                                                    <option value="Initial">Inicial</option>
                                                    <option value="General">General</option>
                                                    <option value="Additional">Adicional</option>
                                                    <option value="Special">Especial</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Estado *
                                                </label>
                                                <select
                                                    value={currentService.state}
                                                    onChange={(e) => setCurrentService({ ...currentService, state: e.target.value })}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                >
                                                    <option value="CREADO">Creado</option>
                                                    <option value="EN_PROCESO">En Proceso</option>
                                                    <option value="OBSERVADO">Observado</option>
                                                    <option value="FINALIZADO">Finalizado</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Valor Neto *
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={currentService.netValue}
                                                    onChange={(e) => setCurrentService({ ...currentService, netValue: Number(e.target.value) })}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    IVA
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={currentService.iva}
                                                    onChange={(e) => setCurrentService({ ...currentService, iva: Number(e.target.value) })}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Valor Bruto
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentService.grossValue}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-3">
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Notas de Venta
                                        </label>
                                        <textarea
                                            value={currentService.saleNotes}
                                            onChange={(e) => setCurrentService({ ...currentService, saleNotes: e.target.value })}
                                            rows={2}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Notas adicionales..."
                                        />
                                    </div>
                                </div>
                                
                                {/* Botones Guardar y Cancelar */}
                                <div className="mt-4 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={cancelServiceForm}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={addOrUpdateService}
                                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                                    >
                                        <HiPlus className="h-5 w-5" />
                                        <span>Guardar Servicio</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Botones finales */}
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
                            disabled={loading || servicesList.length === 0}
                            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
                        >
                            <HiSave className="h-5 w-5" />
                            <span>{loading ? 'Guardando...' : 'Crear Working'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
