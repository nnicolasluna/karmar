import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed for BD_Karmar...');

    // ============================================
    // ROLES con permisos
    // ============================================
    console.log('Creating roles...');

    const administrador = await prisma.role.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: 'Administrador',
            accessPrivileges: JSON.stringify([
                'dashboard',
                'workings',
                'comprobantes',
                'clients',
                'providers',
                'consignees',
                'services',
                'users',
                'roles',
                'invoices',
            ]),
            actions: JSON.stringify(['*', 'view_financial_data', 'export_data']), // Todas las acciones
        },
    });

    const contador = await prisma.role.upsert({
        where: { id: 2 },
        update: {},
        create: {
            name: 'Contador',
            accessPrivileges: JSON.stringify([
                'dashboard',
                'workings',
                'clients',
                'providers',
                'invoices',
            ]),
            actions: JSON.stringify([
                'view_working',
                'view_client',
                'view_provider',
                'create_invoice',
                'edit_invoice',
                'view_invoice',
                'export_reports',
                'view_financial_data',
                'export_data',
            ]),
        },
    });

    const operadorMaestro = await prisma.role.upsert({
        where: { id: 3 },
        update: {},
        create: {
            name: 'Operador Maestro',
            accessPrivileges: JSON.stringify([
                'dashboard',
                'workings',
                'clients',
                'providers',
                'services',
            ]),
            actions: JSON.stringify([
                'create_working',
                'edit_working',
                'delete_working',
                'view_working',
                'create_client',
                'edit_client',
                'create_provider',
                'edit_provider',
            ]),
        },
    });

    const operador = await prisma.role.upsert({
        where: { id: 4 },
        update: {},
        create: {
            name: 'Operador',
            accessPrivileges: JSON.stringify(['dashboard', 'workings']),
            actions: JSON.stringify([
                'view_working',
            ]),
        },
    });

    console.log('✅ Roles created');

    // ============================================
    // USUARIOS (uno por rol)
    // ============================================
    console.log('Creating users...');

    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await prisma.userAccount.upsert({
        where: { email: 'admin@karmar.com' },
        update: {},
        create: {
            username: 'admin',
            email: 'admin@karmar.com',
            password: adminPassword,
            name: 'Carlos',
            lastName: 'Administrador',
            position: 'Gerente General',
            roleId: administrador.id,
            phone: '+591 70000001',
            identificationNumber: '1234567',
            admissionDate: new Date('2024-01-01'),
        },
    });

    const contadorPassword = await bcrypt.hash('contador123', 10);
    const contadorUser = await prisma.userAccount.upsert({
        where: { email: 'contador@karmar.com' },
        update: {},
        create: {
            email: 'contador@karmar.com',
            password: contadorPassword,
            username: 'contador',
            name: 'Maria',
            lastName: 'Contador',
            position: 'Contador',
            roleId: contador.id,
            phone: '+591 70000002',
            identificationNumber: '2345678',
            admissionDate: new Date('2024-01-15'),
        },
    });

    const operadorMaestroPassword = await bcrypt.hash('maestro123', 10);
    const operadorMaestroUser = await prisma.userAccount.upsert({
        where: { email: 'maestro@karmar.com' },
        update: {},
        create: {
            username: 'maestro',
            email: 'maestro@karmar.com',
            password: operadorMaestroPassword,
            name: 'Juan',
            lastName: 'Maestro',
            position: 'Operador Senior',
            roleId: operadorMaestro.id,
            phone: '+591 70000003',
            identificationNumber: '3456789',
            admissionDate: new Date('2024-02-01'),
        },
    });

    const operadorPassword = await bcrypt.hash('operador123', 10);
    const operadorUser = await prisma.userAccount.upsert({
        where: { email: 'operador@karmar.com' },
        update: {},
        create: {
            username: 'operador',
            email: 'operador@karmar.com',
            password: operadorPassword,
            name: 'Pedro',
            lastName: 'Operador',
            position: 'Operador',
            roleId: operador.id,
            phone: '+591 70000004',
            identificationNumber: '4567890',
            admissionDate: new Date('2024-03-01'),
        },
    });

    console.log('✅ Users created');

    // ============================================
    // CLIENTES
    // ============================================
    console.log('Creating clients...');

    const clients = [
        {
            name: 'Importadora ABC',
            country: 'Bolivia',
            contact: 'Roberto Gómez',
            phone: '+591 33333001',
            email: 'contacto@importadoraabc.com',
        },
        {
            name: 'Exportaciones XYZ',
            country: 'Chile',
            contact: 'Ana Silva',
            phone: '+56 912345678',
            email: 'info@exportacionesxyz.cl',
        },
        {
            name: 'Logistics Global',
            country: 'Perú',
            contact: 'Luis Torres',
            phone: '+51 123456789',
            email: 'info@logisticsglobal.pe',
        },
    ];

    for (const client of clients) {
        await prisma.client.create({ data: client });
    }

    console.log('✅ Clients created');

    // ============================================
    // PROVIDERS
    // ============================================
    console.log('Creating providers...');

    const providers = [
        {
            name: 'Transportes del Norte',
            nitRuc: '1029384756',
            contact: 'Mario Rojas',
            address: 'Av. Principal 123, La Paz',
        },
        {
            name: 'Servicios Portuarios SA',
            nitRuc: '9876543210',
            contact: 'Carmen López',
            address: 'Puerto de Arica, Chile',
        },
        {
            name: 'Almacenes Seguros',
            nitRuc: '5647382910',
            contact: 'Diego Martínez',
            address: 'Zona Industrial, Cochabamba',
        },
    ];

    for (const provider of providers) {
        await prisma.provider.create({ data: provider });
    }

    console.log('✅ Providers created');

    // ============================================
    // SERVICIOS (Charges)
    // ============================================
    console.log('Creating charges...');

    const charges = [
        { name: 'Almacenaje', description: 'Servicio de almacenamiento' },
        { name: 'Transporte', description: 'Servicio de transporte terrestre' },
        { name: 'Aduana', description: 'Trámites aduaneros' },
        { name: 'Inspección', description: 'Inspección de contenedores' },
    ];

    const createdCharges = [];
    for (const charge of charges) {
        createdCharges.push(await prisma.charge.create({ data: charge }));
    }

    console.log('✅ Charges created');

    // ============================================
    // SERVICES (Catalog)
    // ============================================
    console.log('Creating services...');

    const services = [
        { name: 'Importación', description: 'Servicio completo de importación' },
        { name: 'Exportación', description: 'Servicio completo de exportación' },
        { name: 'Desconsolidación', description: 'Desconsolidación de contenedores' },
        { name: 'Consolidación', description: 'Consolidación de carga' },
        { name: 'Almacenaje Temporal', description: 'Almacenaje temporal de mercancías' },
    ];

    const createdServices = [];
    for (const service of services) {
        createdServices.push(await prisma.service.create({ data: service }));
    }

    console.log('✅ Services created');

    // ============================================
    // CONSIGNEES
    // ============================================
    console.log('Creating consignees...');

    const consignees = [
        {
            name: 'Almacén Central',
            address: 'Av. del Puerto 456',
            phone: '+591 44444001',
            email: 'almacen@central.com',
            contact: 'José Pérez',
        },
        {
            name: 'Depósito Norte',
            address: 'Zona Norte, El Alto',
            phone: '+591 44444002',
            email: 'contacto@depositonorte.com',
            contact: 'Laura García',
        },
    ];

    for (const consignee of consignees) {
        await prisma.consignee.create({ data: consignee });
    }

    console.log('✅ Consignees created');

    // ============================================
    // CONTAINER TYPES
    // ============================================
    console.log('Creating container types...');

    const containerTypes = [
        {
            name: "20' DRY VAN",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "40' DRY VAN",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "20' HIGH CUBE",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "40' HIGH CUBE",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "20' OPEN TOP",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "40' OPEN TOP",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "20' REEFER",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "40' REEFER",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "20' FLAT RACK",
            description: '',
            material: '',
            dimensions: '',
        },
        {
            name: "40' FLAT RACK",
            description: '',
            material: '',
            dimensions: '',
        },
    ];

    const createdContainerTypes = [];
    for (const containerType of containerTypes) {
        createdContainerTypes.push(await prisma.containerType.create({ data: containerType }));
    }

    console.log('✅ Container types created');

    // ============================================
    // PRODUCTS
    // ============================================
    console.log('Creating products...');

    const products = [
        {
            name: 'Transporte Terrestre',
            cost: 1500,
            description: 'Transporte desde puerto a destino',
            type: 'Servicio',
            providerId: 1,
        },
        {
            name: 'Almacenaje Temporal',
            cost: 800,
            description: 'Almacenaje por día',
            type: 'Servicio',
            providerId: 3,
        },
        {
            name: 'Precintos de Seguridad',
            cost: 50,
            description: 'Precintos metálicos',
            type: 'Material',
            providerId: 2,
        },
    ];

    for (const product of products) {
        await prisma.product.create({ data: product });
    }

    console.log('✅ Products created');

    // ============================================
    // WORKING DE EJEMPLO
    // ============================================
    console.log('Creating sample working...');

    const additionalData = await prisma.workingAdditionalData.create({
        data: {
            epiTranslateDate: new Date('2024-11-10'),
            emptyReturn: new Date('2024-11-15'),
            paidGate: new Date('2024-11-12'),
            demurrage: new Date('2024-11-20'),
        },
    });


    const working = await prisma.working.create({
        data: {
            workingNumber: 'WA0001',
            ship: 'MSC Oscar',
            clientId: 1,
            consigneeId: 1,
            destiny: 'La Paz, Bolivia',
            blBooking: 'BL123456',
            purchaseTotal: 0,
            saleTotal: 0,
            profitLoss: 0,
            workingAdditionalDataId: additionalData.id,
            createUserId: 3, // Operador Maestro (Assuming id 3)
            workingSales: {
                create: [
                    {
                        serviceId: createdServices[0].id,
                        type: 'Service',
                        category: 'General',
                        state: 'CREADO',
                        netValue: 250000,
                        iva: 47500,
                        grossValue: 297500,
                        notes: 'Venta inicial del servicio',
                        saleOrderDate: new Date('2024-01-15'),
                        containerTypeId: createdContainerTypes[0].id,
                        chargeId: createdCharges[0].id,
                        weight: 15000,
                        quantity: 1,
                        turn: 'Día',
                        brandContainer: 'Maersk',
                        receptionDate: new Date('2024-01-15'),
                        operationDate: new Date('2024-01-16'),
                        storage: 'Bodega A',
                    },
                ],
            },
        },
    });

    const totalPurchases = await prisma.workingPurchase.aggregate({
        where: { workingId: working.id },
        _sum: { grossValue: true },
    });

    const totalSales = await prisma.workingSale.aggregate({
        where: { workingId: working.id },
        _sum: { grossValue: true },
    });

    const purchaseTotal = totalPurchases._sum.grossValue || 0;
    const saleTotal = totalSales._sum.grossValue || 0;
    const profitLoss = Number(saleTotal) - Number(purchaseTotal);

    await prisma.working.update({
        where: { id: working.id },
        data: {
            purchaseTotal,
            saleTotal,
            profitLoss,
        },
    });

    console.log('✅ Sample working created with purchases and sales');

    console.log('🎉 Seed completed successfully!');
    console.log('\n📋 Test credentials:');
    console.log('Administrador: admin@karmar.com / admin123');
    console.log('Contador: contador@karmar.com / contador123');
    console.log('Operador Maestro: maestro@karmar.com / maestro123');
    console.log('Operador: operador@karmar.com / operador123');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
