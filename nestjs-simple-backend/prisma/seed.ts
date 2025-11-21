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
                'clients',
                'providers',
                'consignees',
                'services',
                'users',
                'roles',
                'invoices',
            ]),
            actions: JSON.stringify(['*']), // Todas las acciones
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
                'create_purchase',
                'edit_purchase',
                'delete_purchase',
                'create_sale',
                'edit_sale',
                'delete_sale',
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
                'create_purchase',
                'create_sale',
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
            phone: '+51 987654321',
            email: 'contacto@logisticsglobal.pe',
        },
    ];

    for (const client of clients) {
        await prisma.client.create({ data: client });
    }

    console.log('✅ Clients created');

    // ============================================
    // PROVEEDORES
    // ============================================
    console.log('Creating providers...');

    const providers = [
        {
            name: 'Transportes del Norte',
            nit: '1029384756',
            contact: 'Mario Rojas',
            address: 'Av. Principal 123, La Paz',
        },
        {
            name: 'Servicios Portuarios SA',
            nit: '9876543210',
            contact: 'Carmen López',
            address: 'Puerto de Arica, Chile',
        },
        {
            name: 'Almacenes Seguros',
            nit: '5647382910',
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

    for (const charge of charges) {
        await prisma.charge.create({ data: charge });
    }

    console.log('✅ Charges created');

    // ============================================
    // SERVICES
    // ============================================
    console.log('Creating services...');

    const services = [
        { name: 'Importación', cost: 2500, description: 'Servicio completo de importación' },
        { name: 'Exportación', cost: 2800, description: 'Servicio completo de exportación' },
        { name: 'Desconsolidación', cost: 1500, description: 'Desconsolidación de contenedores' },
        { name: 'Consolidación', cost: 1200, description: 'Consolidación de carga' },
        { name: 'Almacenaje Temporal', cost: 500, description: 'Almacenaje temporal de mercancías' },
    ];

    for (const service of services) {
        await prisma.service.create({ data: service });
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
            name: "20' Standard",
            description: 'Contenedor estándar de 20 pies',
            material: 'Acero',
            dimensions: '20x8x8.5 ft',
        },
        {
            name: "40' Standard",
            description: 'Contenedor estándar de 40 pies',
            material: 'Acero',
            dimensions: '40x8x8.5 ft',
        },
        {
            name: "40' High Cube",
            description: 'Contenedor de 40 pies altura extra',
            material: 'Acero',
            dimensions: '40x8x9.5 ft',
        },
    ];

    for (const containerType of containerTypes) {
        await prisma.containerType.create({ data: containerType });
    }

    console.log('✅ Container types created');

    // ============================================
    // CATEGORÍAS
    // ============================================
    console.log('Creating categories...');

    const categoryPurchases = [
        { name: 'Transporte', accountingAccount: '6100' },
        { name: 'Almacenaje', accountingAccount: '6200' },
        { name: 'Servicios Portuarios', accountingAccount: '6300' },
    ];

    for (const category of categoryPurchases) {
        await prisma.categoryPurchase.create({ data: category });
    }

    const categorySales = [
        { name: 'Servicios Logísticos', accountingAccount: '7100' },
        { name: 'Manejo de Carga', accountingAccount: '7200' },
    ];

    for (const category of categorySales) {
        await prisma.categorySale.create({ data: category });
    }

    console.log('✅ Categories created');

    // ============================================
    // TIPOS DE COMPRA Y VENTA
    // ============================================
    console.log('Creating types...');

    await prisma.typePurchase.create({
        data: {
            name: 'Transporte Terrestre',
            providerId: 1,
            categoryPurchaseId: 1,
        },
    });

    await prisma.typePurchase.create({
        data: {
            name: 'Almacenaje Temporal',
            providerId: 3,
            categoryPurchaseId: 2,
        },
    });

    await prisma.typeSale.create({
        data: {
            name: 'Servicio Completo',
            providerId: null,
            categorySaleId: 1,
        },
    });

    await prisma.typeSale.create({
        data: {
            name: 'Manejo de Contenedores',
            providerId: null,
            categorySaleId: 2,
        },
    });

    console.log('✅ Types created');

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
            workingNumber: 'WK-2024-001',
            ship: 'MSC Oscar',
            turn: 'T-001',
            clientId: 1,
            consigneeId: 1,
            destiny: 'La Paz, Bolivia',
            serviceId: 1, // Importación
            containerTypeId: 2,
            blBooking: 'BL123456',
            quantity: 2,
            chargeId: 1,
            weight: 25000,
            brandContainer: 'MAERSK',
            receptionDate: new Date('2024-11-05'),
            operationDate: new Date('2024-11-08'),
            storage: 'A-101',
            purchaseTotal: 0,
            saleTotal: 0,
            profitLoss: 0,
            workingAdditionalDataId: additionalData.id,
            createUserId: operadorMaestroUser.id,
        },
    });

    // Crear purchases para el working
    await prisma.workingPurchase.create({
        data: {
            workingId: working.id,
            typePurchaseId: 1,
            netValue: 1500,
            iva: 195,
            grossValue: 1695,
            state: 'Pagado',
            purchaseOrderDate: new Date('2024-11-06'),
            clientId: 1,
            notes: 'Transporte desde puerto',
        },
    });

    await prisma.workingPurchase.create({
        data: {
            workingId: working.id,
            typePurchaseId: 2,
            netValue: 800,
            iva: 104,
            grossValue: 904,
            state: 'Pendiente',
            purchaseOrderDate: new Date('2024-11-07'),
            clientId: 1,
            notes: 'Almacenaje por 5 días',
        },
    });

    //​ Crear sales para el working
    await prisma.workingSale.create({
        data: {
            workingId: working.id,
            typeSaleId: 1,
            netValue: 3500,
            iva: 455,
            grossValue: 3955,
            state: 'Facturado',
            saleOrderDate: new Date('2024-11-08'),
            clientId: 1,
            notes: 'Servicio completo de importación',
        },
    });

    // Actualizar totales del working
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
