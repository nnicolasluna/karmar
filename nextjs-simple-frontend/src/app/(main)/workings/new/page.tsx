'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HiArrowLeft, HiSave, HiPlus, HiTrash, HiPencil, HiCube, HiScale, HiClock, HiCurrencyDollar } from 'react-icons/hi';
import { toast } from 'sonner';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { registerLocale } from  "react-datepicker";
import { es } from 'date-fns/locale/es';
import { workingsService } from '@/services/workings.service';
import { clientsService } from '@/services/clients.service';
import { consigneesService } from '@/services/consignees.service';
import { servicesService } from '@/services/services.service';
import { containerTypesService } from '@/services/container-types.service';
import { chargesService } from '@/services/charges.service';

registerLocale('es', es);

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
    storageCostDay?: number;
    totalStorageCost?: number;
    hasStorageCost?: boolean;
    // Campos de venta
    type: string;
    category: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state: string;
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
        storageCostDay: 0,
        totalStorageCost: 0,
        hasStorageCost: false,
        // Campos de venta
        type: 'Service',
        category: 'General',
        netValue: 0,
        iva: 0,
        grossValue: 0,
        state: 'CREADO',
    });

    useEffect(() => {
        loadCatalogs();
    }, []);

    useEffect(() => {
        const netWithStorage = Number(currentService.netValue || 0) + Number(currentService.totalStorageCost || 0);
        const gross = netWithStorage + Number(currentService.iva || 0);
        setCurrentService((prev) => ({ ...prev, grossValue: gross }));
    }, [currentService.netValue, currentService.iva, currentService.totalStorageCost]);

    // Auto-calculate storage when dates change
    useEffect(() => {
        if (currentService.receptionDate && currentService.operationDate) {
            const reception = new Date(currentService.receptionDate);
            const operation = new Date(currentService.operationDate);
            const diffTime = Math.abs(operation.getTime() - reception.getTime());
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            let totalStorage = 0;
            if (currentService.hasStorageCost && currentService.storageCostDay) {
                const billableDays = Math.max(0, diffDays - 2);
                totalStorage = billableDays * currentService.storageCostDay;
            }

            const storageValue = `${diffDays} días`;
            setCurrentService((prev) => ({ 
                ...prev, 
                storage: storageValue,
                totalStorageCost: totalStorage 
            }));
        } else {
            setCurrentService((prev) => ({ 
                ...prev, 
                storage: '',
                totalStorageCost: 0 
            }));
        }
    }, [currentService.receptionDate, currentService.operationDate, currentService.hasStorageCost, currentService.storageCostDay]);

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
            storageCostDay: 0,
            totalStorageCost: 0,
            hasStorageCost: false,
            type: 'Service',
            category: 'General',
            netValue: 0,
            iva: 0,
            grossValue: 0,
            state: 'CREADO',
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

        // Use a local variable to get the most up-to-date list, including any auto-saved service
        let finalServicesList = [...servicesList];

            // Auto-save pending service if form is being edited (even if incomplete, to avoid data loss)
            if (showServiceForm && currentService.name.trim()) {
                if (editingServiceIndex !== null) {
                    finalServicesList[editingServiceIndex] = currentService;
                } else {
                    finalServicesList.push(currentService);
                }
                // Update state for UI consistency
                setServicesList(finalServicesList);
                
                // Reset and hide form
                resetServiceForm();
                setShowServiceForm(false);
            }

            if (finalServicesList.length === 0) {
                toast.error('Debe agregar al menos un servicio');
                return;
            }

            setLoading(true);

            try {
                // Build workingSales array from all services
                const workingSales = finalServicesList.map((service) => {
                    // Validate Service ID
                    let serviceId = Number(service.id);
                    if (isNaN(serviceId) || serviceId <= 0) {
                        const foundService = services.find(s => s.name === service.name);
                        if (foundService) {
                            serviceId = Number(foundService.id);
                        } else {
                            throw new Error(`Service ID inválido para: ${service.name}`);
                        }
                    }

                    // Combine notes
                    const combinedNotes = service.notes;

                    return {
                        serviceId: serviceId,
                        type: service.type || 'Service',
                        category: service.category || 'General',
                        netValue: Number(service.netValue || 0),
                        iva: Number(service.iva || 0),
                        grossValue: Number(service.grossValue || 0),
                        state: service.state || 'CREADO',
                        notes: combinedNotes,
                        saleOrderDate: service.receptionDate || new Date().toISOString(),
                        clientId: formData.clientId ? Number(formData.clientId) : undefined,
                        // Operational fields
                        weight: service.weight !== undefined && service.weight !== null ? Number(service.weight) : undefined,
                        turn: service.turn || undefined,
                        quantity: service.quantity ? Number(service.quantity) : undefined,
                        brandContainer: service.brandContainer || undefined,
                        receptionDate: service.receptionDate || undefined,
                        operationDate: service.operationDate || undefined,
                        storage: service.storage || undefined,
                        containerTypeId: service.containerTypeId ? Number(service.containerTypeId) : undefined,
                        chargeId: service.chargeId ? Number(service.chargeId) : undefined,
                        storageCostDay: service.storageCostDay ? Number(service.storageCostDay) : undefined,
                        totalStorageCost: service.totalStorageCost ? Number(service.totalStorageCost) : undefined,
                    };
                });

                // Construct payload for Working creation
                const workingPayload: any = {
                    workingNumber: formData.workingNumber || undefined,
                    ship: formData.ship || undefined,
                    clientId: formData.clientId ? Number(formData.clientId) : undefined,
                    consigneeId: formData.consigneeId ? Number(formData.consigneeId) : undefined,
                    destiny: formData.destiny || undefined,
                    blBooking: formData.blBooking || undefined,
                    state: formData.state || 'CREADO',
                    workingSales: workingSales, // Send all services as sales
                };

                await workingsService.create(workingPayload);

                toast.success(`Working creado con ${workingSales.length} servicio(s)`);
                router.push('/workings');
            } catch (error: any) {
                console.error('Error:', error);
                const errorMessage = error.response?.data?.message || error.message || 'Error al crear el working';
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
                                    BL/Booking *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.blBooking}
                                    onChange={(e) => setFormData({ ...formData, blBooking: e.target.value })}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Nave
                                </label>
                                <input
                                    type="text"
                                    value={formData.ship}
                                    onChange={(e) => setFormData({ ...formData, ship: e.target.value })}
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
                            <div className="mb-8 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                                            <tr>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Nombre
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Precio (Neto)
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Carga
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Contenedor
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Cantidad
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Peso
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Almacenamiento
                                                </th>
                                                <th scope="col" className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                                    Acciones
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                            {servicesList.map((service, index) => {
                                                // Calculate days difference
                                                let days = '-';
                                                if (service.operationDate && service.receptionDate) {
                                                    const start = new Date(service.receptionDate);
                                                    const end = new Date(service.operationDate);
                                                    const diffTime = Math.abs(end.getTime() - start.getTime());
                                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                                                    days = diffDays.toString();
                                                }

                                                return (
                                                    <tr key={service.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                        <td className="whitespace-nowrap px-4 py-2">
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                                    {service.name}
                                                                </span>
                                                                <span className={`mt-0.5 inline-flex w-fit items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${service.type === 'Service'
                                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                                        : service.type === 'Product'
                                                                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                                                                            : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                                                    }`}>
                                                                    {service.type === 'Service' ? 'Servicio' : service.type === 'Product' ? 'Producto' : 'Mixto'}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300 font-medium">
                                                            ${service.netValue}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {charges.find(c => c.id === service.chargeId)?.name || '-'}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {containerTypes.find(c => c.id === service.containerTypeId)?.name || '-'}
                                                            {service.brandContainer && <span className="block text-xs text-gray-400">{service.brandContainer}</span>}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {service.quantity}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {service.weight ? `${service.weight} kg` : '-'}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-600 dark:text-gray-300">
                                                            {days}
                                                        </td>
                                                        <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-medium">
                                                            <div className="flex justify-end gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => editService(index)}
                                                                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                                                    title="Editar"
                                                                >
                                                                    <HiPencil className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeService(index)}
                                                                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                                                    title="Eliminar"
                                                                >
                                                                    <HiTrash className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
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
                                
                                <div className="space-y-4">
                                    {/* Fila 1: Nombre, Descripción, Turno */}
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Nombre del Servicio *
                                            </label>
                                            <select
                                                value={services.find(s => s.name === currentService.name)?.id || ''}
                                                onChange={handleServiceChange}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                                            <div className="flex min-h-[30px] w-full items-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                {currentService.description || 'Sin descripción'}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Turno
                                            </label>
                                            <input
                                                type="text"
                                                value={currentService.turn}
                                                onChange={(e) => setCurrentService({ ...currentService, turn: e.target.value })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Fila 2: Cantidad, Peso, Almacenamiento, Carga */}
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Cantidad
                                            </label>
                                            <input
                                                type="number"
                                                value={currentService.quantity}
                                                onChange={(e) => setCurrentService({ ...currentService, quantity: Number(e.target.value) })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Almacenamiento (calculado)
                                            </label>
                                            <input
                                                type="text"
                                                value={currentService.storage}
                                                readOnly
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                                placeholder="Se calcula automáticamente"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Carga
                                            </label>
                                            <select
                                                value={currentService.chargeId}
                                                onChange={(e) => setCurrentService({ ...currentService, chargeId: e.target.value })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                            >
                                                <option value="">Seleccionar...</option>
                                                {charges.map((item) => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Fila 3: Tipo Contenedor, Marca, Fecha Recepción, Fecha Operación */}
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Tipo de Contenedor
                                            </label>
                                            <select
                                                value={currentService.containerTypeId}
                                                onChange={(e) => setCurrentService({ ...currentService, containerTypeId: e.target.value })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Fecha Recepción
                                            </label>
                                            <DatePicker
                                                selected={currentService.receptionDate ? new Date(currentService.receptionDate) : null}
                                                onChange={(date) => setCurrentService({ ...currentService, receptionDate: date ? date.toISOString().split('T')[0] : '' })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                                dateFormat="dd/MM/yyyy"
                                                placeholderText="Seleccionar fecha"
                                                locale={es}
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Fecha Operación
                                            </label>
                                            <DatePicker
                                                selected={currentService.operationDate ? new Date(currentService.operationDate) : null}
                                                onChange={(date) => setCurrentService({ ...currentService, operationDate: date ? date.toISOString().split('T')[0] : '' })}
                                                disabled={!currentService.name}
                                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
                                                dateFormat="dd/MM/yyyy"
                                                placeholderText="Seleccionar fecha"
                                                locale={es}
                                            />
                                        </div>
                                    </div>

                                    {/* Costos de Almacenamiento */}
                                    <div className="border-t border-gray-200 pt-4 mt-2 dark:border-gray-700">
                                        <div className="flex items-center gap-2 mb-4">
                                            <input
                                                type="checkbox"
                                                id="hasStorageCost"
                                                checked={currentService.hasStorageCost || false}
                                                onChange={(e) => setCurrentService({ ...currentService, hasStorageCost: e.target.checked })}
                                                disabled={!currentService.name}
                                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                                            />
                                            <label htmlFor="hasStorageCost" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Aplicar costo de almacenamiento
                                            </label>
                                        </div>

                                        {currentService.hasStorageCost && (
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <div>
                                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Costo diario
                                                    </label>
                                                    <div className="relative">
                                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                            <span className="text-gray-500 sm:text-sm">$</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={currentService.storageCostDay || ''}
                                                            onChange={(e) => setCurrentService({ ...currentService, storageCostDay: Number(e.target.value) })}
                                                            className="block w-full rounded-md border border-gray-300 pl-7 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                        Se aplica a partir del 3er día.
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Costo Total Almacenamiento
                                                    </label>
                                                    <div className="relative">
                                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                            <span className="text-gray-500 sm:text-sm">$</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            value={currentService.totalStorageCost || 0}
                                                            readOnly
                                                            className="block w-full rounded-md border border-gray-300 bg-gray-50 pl-7 px-3 py-1.5 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Fila 4: Detalles de Venta */}
                                    <div className="border-t border-gray-200 pt-4 mt-2 dark:border-gray-700">
                                        <h4 className="text-xs font-medium text-gray-900 dark:text-white mb-3">Detalles de Venta</h4>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
                                            <div>
                                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Tipo *
                                                </label>
                                                <select
                                                    value={currentService.type}
                                                    onChange={(e) => setCurrentService({ ...currentService, type: e.target.value })}
                                                    disabled={!currentService.name}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                    disabled={!currentService.name}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                    disabled={!currentService.name}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                    disabled={!currentService.name}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                    disabled={!currentService.name}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
                                                    disabled
                                                    className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Notas */}
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Notas
                                        </label>
                                        <textarea
                                            value={currentService.notes}
                                            onChange={(e) => setCurrentService({ ...currentService, notes: e.target.value })}
                                            rows={2}
                                            disabled={!currentService.name}
                                            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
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
