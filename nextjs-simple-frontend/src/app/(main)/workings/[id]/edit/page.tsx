'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HiArrowLeft, HiSave, HiPlus, HiTrash, HiPencil, HiCube, HiScale, HiClock, HiCurrencyDollar } from 'react-icons/hi';
import { toast } from 'sonner';
import { workingsService } from '@/services/workings.service';
import { clientsService } from '@/services/clients.service';
import { consigneesService } from '@/services/consignees.service';
import { servicesService } from '@/services/services.service';
import { containerTypesService } from '@/services/container-types.service';
import { chargesService } from '@/services/charges.service';
import type { Working } from '@/types/working';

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
    type: string;
    category: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state: string;
    saleNotes: string;

    saleId?: string; // ID of the WorkingSale for updates
}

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
    const [servicesList, setServicesList] = useState<ServiceSale[]>([]);
    const [deletedSales, setDeletedSales] = useState<string[]>([]);
    const [editingServiceIndex, setEditingServiceIndex] = useState<number | null>(null);
    const [showServiceForm, setShowServiceForm] = useState(false);

    const [formData, setFormData] = useState({
        workingNumber: '',
        ship: '',
        blBooking: '',
        destiny: '',
        clientId: '',
        consigneeId: '',
        state: '',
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
        type: 'Service',
        category: 'General',
        netValue: 0,
        iva: 0,
        grossValue: 0,
        state: 'CREADO',
        saleNotes: '',
    });

    useEffect(() => {
        loadData();
    }, [id]);

    useEffect(() => {
        const gross = Number(currentService.netValue || 0) + Number(currentService.iva || 0);
        setCurrentService((prev) => ({ ...prev, grossValue: gross }));
    }, [currentService.netValue, currentService.iva]);

    const loadData = async () => {
        try {
            const [workingData, clientsData, consigneesData, servicesData, containerTypesData, chargesData] = await Promise.all([
                workingsService.getById(id),
                clientsService.getAll(),
                consigneesService.getAll(),
                servicesService.getAll(),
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
                blBooking: workingData.blBooking || '',
                destiny: workingData.destiny || '',
                clientId: workingData.clientId || '',
                consigneeId: workingData.consigneeId || '',
                state: workingData.state || '',
            });

            // Prepare services list
            const allServices: ServiceSale[] = [];

            // 1. Add Main Working Service as the first item
            if (workingData.service) {
                allServices.push({
                    id: workingData.service.serviceId?.toString() || Math.random().toString(), // Use Service Catalog ID
                    name: workingData.service.name || '',
                    cost: workingData.service.cost || 0,
                    description: workingData.service.description || '',
                    weight: workingData.service.weight || 0,
                    turn: workingData.service.turn || '',
                    quantity: workingData.service.quantity || 1,
                    brandContainer: workingData.service.brandContainer || '',
                    receptionDate: workingData.service.receptionDate ? new Date(workingData.service.receptionDate).toISOString().split('T')[0] : '',
                    operationDate: workingData.service.operationDate ? new Date(workingData.service.operationDate).toISOString().split('T')[0] : '',
                    storage: workingData.service.storage || '',
                    containerTypeId: workingData.service.containerTypeId?.toString() || '',
                    chargeId: workingData.service.chargeId?.toString() || '',
                    notes: workingData.service.notes || '',
                    type: 'Service', // Main service is always type Service
                    category: 'General',
                    netValue: workingData.service.cost || 0, // Assuming cost is net value for main service
                    iva: 0, // TODO: Handle IVA if stored
                    grossValue: workingData.service.cost || 0,
                    state: workingData.state || 'CREADO',
                    saleNotes: workingData.service.notes || '',
                });
            }

            // 2. Add existing sales
            // 2. Add existing sales (excluding the initial sale which corresponds to the main service)
            if (workingData.workingSales && workingData.workingSales.length > 0) {
                // Find the initial sale to link it to the main service
                const initialSale = workingData.workingSales.find((s: any) => s.category === 'Initial');
                
                if (initialSale && allServices.length > 0) {
                    // Link the initial sale ID to the main service (index 0)
                    allServices[0].saleId = initialSale.id.toString();
                }

                const sales: ServiceSale[] = workingData.workingSales
                    .filter((sale: any) => sale.category !== 'Initial') // Exclude initial sale
                    .map((sale: any) => ({
                        id: sale.serviceId?.toString() || Math.random().toString(), // Service Catalog ID
                        saleId: sale.id?.toString(), // WorkingSale ID
                        name: sale.service?.name || '',
                        cost: 0,
                        description: sale.service?.description || '',
                        weight: 0, 
                        turn: '',
                        quantity: 1,
                        brandContainer: '',
                        receptionDate: sale.saleOrderDate ? new Date(sale.saleOrderDate).toISOString().split('T')[0] : '',
                        operationDate: '',
                        storage: '',
                        containerTypeId: '',
                        chargeId: '',
                        notes: sale.notes || '',
                        type: sale.type || 'Service',
                        category: sale.category || 'General',
                        netValue: Number(sale.netValue || 0),
                        iva: Number(sale.iva || 0),
                        grossValue: Number(sale.grossValue || 0),
                        state: sale.state || 'CREADO',
                        saleNotes: sale.notes || '',
                    }));
                allServices.push(...sales);
            }
            
            setServicesList(allServices);

        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Error al cargar datos');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const serviceId = e.target.value;
        const selectedService = services.find((s) => s.id.toString() === serviceId);

        if (selectedService) {
            setCurrentService({
                ...currentService,
                id: selectedService.id,
                name: selectedService.name,
                description: selectedService.description || '',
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
            // Preserve the saleId if it exists
            updated[editingServiceIndex] = {
                ...currentService,
                saleId: updated[editingServiceIndex].saleId
            };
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
        if (index === 0) {
            toast.error('No se puede eliminar el servicio principal');
            return;
        }
        const serviceToRemove = servicesList[index];
        if (serviceToRemove.saleId) {
            setDeletedSales([...deletedSales, serviceToRemove.saleId]);
        }
        setServicesList(servicesList.filter((_, i) => i !== index));
        toast.success('Servicio eliminado');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Auto-save pending service if form is being edited
            if (showServiceForm && currentService.name.trim() && currentService.netValue > 0) {
                console.log('Auto-saving pending service before submit');
                if (editingServiceIndex !== null) {
                    const updated = [...servicesList];
                    updated[editingServiceIndex] = {
                        ...currentService,
                        saleId: updated[editingServiceIndex].saleId
                    };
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

            // The first service is the Main Working Service
            const mainServiceData = servicesList[0];
            console.log('Services List:', servicesList);
            console.log('Main Service Data:', mainServiceData);


            if (!mainServiceData) {
                toast.error('Debe haber al menos un servicio principal');
                setLoading(false);
                return;
            }

            const dataToSend = {
                workingNumber: formData.workingNumber || undefined,
                ship: formData.ship,
                blBooking: formData.blBooking || undefined,
                destiny: formData.destiny || undefined,
                clientId: formData.clientId ? Number(formData.clientId) : undefined,
                consigneeId: formData.consigneeId ? Number(formData.consigneeId) : undefined,
                state: formData.state || undefined,
                
                // Nested WorkingService data from the first service in the list
                workingService: {
                    serviceId: Number(mainServiceData.id), // Catalog Service ID
                    cost: Number(mainServiceData.netValue || mainServiceData.cost || 0),
                    weight: mainServiceData.weight ? Number(mainServiceData.weight) : undefined,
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

            console.log('=== UPDATE PAYLOAD ===');
            console.log('Full payload:', JSON.stringify(dataToSend, null, 2));
            console.log('WorkingService:', dataToSend.workingService);
            console.log('Total services in list:', servicesList.length);
            console.log('Services to process (from index 1):', servicesList.slice(1));

            await workingsService.update(id, dataToSend);

            // Update the Initial Sale corresponding to the main service if it exists
            if (mainServiceData.saleId) {
                const initialSalePayload = {
                    serviceId: Number(mainServiceData.id),
                    type: 'Service',
                    category: 'Initial',
                    netValue: Number(mainServiceData.netValue) || 0,
                    grossValue: Number(mainServiceData.netValue) || 0,
                    state: formData.state || 'CREADO',
                    notes: mainServiceData.notes || `Servicio Inicial: ${mainServiceData.name}`,
                    saleOrderDate: mainServiceData.receptionDate || new Date().toISOString(),
                    clientId: formData.clientId ? Number(formData.clientId) : undefined,
                };
                console.log('Updating Initial Sale:', mainServiceData.saleId, initialSalePayload);
                await workingsService.updateSale(mainServiceData.saleId, initialSalePayload);
            }

            let updatedCount = 0;
            let createdCount = 0;

            // Handle additional sales (create/update)
            // Start from index 1, as index 0 is the main service handled above
            for (let i = 1; i < servicesList.length; i++) {
                const saleData = servicesList[i];
                console.log(`Processing service ${i}:`, saleData);
                
                if (saleData.saleId) {
                    // Update existing sale - don't send workingId or iva
                    const updatePayload = {
                        serviceId: Number(saleData.id),
                        type: saleData.type,
                        category: saleData.category,
                        netValue: Number(saleData.netValue),
                        grossValue: Number(saleData.grossValue),
                        state: saleData.state,
                        notes: saleData.saleNotes || `Servicio adicional: ${saleData.name}`,
                        saleOrderDate: saleData.receptionDate || new Date().toISOString(),
                        clientId: formData.clientId ? Number(formData.clientId) : undefined,
                    };
                    console.log('Updating sale:', saleData.saleId, updatePayload);
                    await workingsService.updateSale(saleData.saleId, updatePayload);
                    updatedCount++;
                } else {
                    // Create new sale - include workingId
                    const createPayload = {
                        workingId: Number(id),
                        serviceId: Number(saleData.id),
                        type: saleData.type,
                        category: saleData.category,
                        netValue: Number(saleData.netValue),
                        iva: Number(saleData.iva),
                        grossValue: Number(saleData.grossValue),
                        state: saleData.state,
                        notes: saleData.saleNotes || `Servicio adicional: ${saleData.name}`,
                        saleOrderDate: saleData.receptionDate || new Date().toISOString(),
                        clientId: formData.clientId ? Number(formData.clientId) : undefined,
                    };
                    console.log('Creating sale:', createPayload);
                    await workingsService.createSale(createPayload);
                    createdCount++;
                }
            }

            // Handle deleted sales
            if (deletedSales.length > 0) {
                await Promise.all(deletedSales.map(id => workingsService.deleteSale(id)));
            }

            toast.success(`Working actualizado. Servicios: ${updatedCount} act, ${createdCount} nuevos, ${deletedSales.length} elim.`);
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
                    Editar Working {formData.workingNumber && <span className="text-gray-500">#{formData.workingNumber}</span>}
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
                            {/* Working Number removed from here */}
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
                                    <option value="">Seleccionar estado...</option>
                                    <option value="CREADO">Creado</option>
                                    <option value="EN_PROCESO">En Proceso</option>
                                    <option value="OBSERVADO">Observado</option>
                                    <option value="FINALIZADO">Finalizado</option>
                                </select>
                            </div>
                        </div>
                    </div>





                    {/* Servicios/Ventas Asociados */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                            Servicios/Ventas Asociados
                        </h2>
                        
                        {/* Lista de servicios agregados */}
                        {servicesList.length > 0 && (
                            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {servicesList.map((service, index) => (
                                    <div
                                        key={index}
                                        className="group relative overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {/* Header del Card */}
                                        <div className="flex items-start justify-between border-b border-gray-100 bg-gradient-to-r from-blue-50 to-transparent p-3 dark:border-gray-700 dark:from-blue-900/20">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900 dark:text-white">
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
                                        Marca de Contenedor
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
                                        Fecha de Recepción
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
                                        Fecha de Operación
                                    </label>
                                    <input
                                        type="date"
                                        value={currentService.operationDate}
                                        onChange={(e) => setCurrentService({ ...currentService, operationDate: e.target.value })}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>

                                {/* Información de Venta */}
                                <div className="lg:col-span-3">
                                    <h4 className="mb-3 text-sm font-medium text-gray-900 dark:text-white">
                                        Información de Venta
                                    </h4>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tipo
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
                                        Categoría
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
                                        Estado de Venta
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
                                        min="0"
                                        value={currentService.netValue}
                                        onChange={(e) => setCurrentService({ ...currentService, netValue: Number(e.target.value) })}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        IVA
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={currentService.iva}
                                        onChange={(e) => setCurrentService({ ...currentService, iva: Number(e.target.value) })}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Valor Bruto (Auto)
                                    </label>
                                    <input
                                        type="text"
                                        value={Number(currentService.grossValue || 0).toFixed(2)}
                                        readOnly
                                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400"
                                    />
                                </div>
                                <div className="lg:col-span-3">
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Notas
                                    </label>
                                    <textarea
                                        value={currentService.saleNotes}
                                        onChange={(e) => setCurrentService({ ...currentService, saleNotes: e.target.value })}
                                        rows={2}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Notas adicionales..."
                                    />
                                </div>

                                {/* Botones Guardar y Cancelar */}
                                <div className="lg:col-span-3 flex gap-3 justify-end">
                                    <button
                                        type="button"
                                        onClick={cancelServiceForm}
                                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={addOrUpdateService}
                                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                                    >
                                        <HiPlus className="h-5 w-5" />
                                        <span>Guardar Servicio</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        )}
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
