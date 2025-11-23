import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
    CreateWorkingDto,
    UpdateWorkingDto,
    CreateWorkingPurchaseDto,
    UpdateWorkingPurchaseDto,
    CreateWorkingSaleDto,
    UpdateWorkingSaleDto,
} from './dto/working.dto';

@Injectable()
export class WorkingsService {
    constructor(private prisma: PrismaService) { }

    async create(createWorkingDto: CreateWorkingDto, userId: bigint) {
        const { additionalData, ...workingData } = createWorkingDto;

        // Create additional data if provided
        let additionalDataId = null;
        if (additionalData) {
            const created = await this.prisma.workingAdditionalData.create({
                data: {
                    epiTranslateDate: additionalData.epiTranslateDate
                        ? new Date(additionalData.epiTranslateDate)
                        : null,
                    emptyReturn: additionalData.emptyReturn
                        ? new Date(additionalData.emptyReturn)
                        : null,
                    paidGate: additionalData.paidGate
                        ? new Date(additionalData.paidGate)
                        : null,
                    demurrage: additionalData.demurrage
                        ? new Date(additionalData.demurrage)
                        : null,
                },
            });
            additionalDataId = created.id;
        }

        // Prepare dates
        const data: any = { ...workingData };
        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.consigneeId) data.consigneeId = BigInt(data.consigneeId);
        if (data.serviceId) data.serviceId = BigInt(data.serviceId);
        if (data.containerTypeId)
            data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);
        if (data.invoiceId) data.invoiceId = BigInt(data.invoiceId);

        const working = await this.prisma.working.create({
            data: {
                ...data,
                workingAdditionalDataId: additionalDataId,
                createUserId: userId,
                purchaseTotal: 0,
                saleTotal: 0,
                profitLoss: 0,
            },
            include: this.getIncludeOptions(),
        });

        // Auto-create initial sale from service
        if (working.serviceId) {
            const service = await this.prisma.service.findUnique({
                where: { id: working.serviceId },
            });

            if (service) {
                await this.createSale({
                    workingId: Number(working.id),
                    serviceId: Number(service.id),
                    type: 'Service',
                    category: 'Initial',
                    netValue: Number(service.cost || 0),
                    iva: 0,
                    grossValue: Number(service.cost || 0),
                    state: 'CREADO',
                    notes: `Servicio Inicial: ${service.name}`,
                    saleOrderDate: new Date().toISOString(),
                    clientId: Number(working.clientId),
                });
            }
        }

        // Fetch the working again to get updated totals
        const updatedWorking = await this.prisma.working.findUnique({
            where: { id: working.id },
            include: this.getIncludeOptions(),
        });

        return this.formatWorking(updatedWorking);
    }

    async findAll(filters?: any) {
        const where: any = {};

        if (filters?.clientId) where.clientId = BigInt(filters.clientId);

        // Date filters
        if (filters?.startDate) {
            where.operationDate = { gte: new Date(filters.startDate) };
        }
        if (filters?.endDate) {
            where.operationDate = {
                ...where.operationDate,
                lte: new Date(filters.endDate),
            };
        }
        if (filters?.receptionDate) {
            // Assuming exact date match for now, or could be range if needed. 
            // Let's support a specific date filter for receptionDate
            const date = new Date(filters.receptionDate);
            const nextDate = new Date(date);
            nextDate.setDate(date.getDate() + 1);

            where.receptionDate = {
                gte: date,
                lt: nextDate,
            };
        }

        // Text filters (partial match)
        if (filters?.workingNumber) {
            where.workingNumber = { contains: filters.workingNumber }; // Default is case-insensitive in some DBs, but Prisma depends on DB collation
        }
        if (filters?.blBooking) {
            where.blBooking = { contains: filters.blBooking };
        }

        // ID/Enum filters (exact match)
        if (filters?.consigneeId) {
            where.consigneeId = BigInt(filters.consigneeId);
        }
        if (filters?.state) {
            where.state = filters.state;
        }

        const workings = await this.prisma.working.findMany({
            where,
            include: this.getIncludeOptions(),
            orderBy: [{ operationDate: 'desc' }, { id: 'desc' }],
        });

        return workings.map((w) => this.formatWorking(w));
    }

    async findOne(id: bigint) {
        const working = await this.prisma.working.findUnique({
            where: { id },
            include: {
                ...this.getIncludeOptions(),
                workingPurchases: {
                    include: {
                        product: {
                            include: {
                                provider: true,
                            },
                        },
                        client: true,
                    },
                },
                workingSales: {
                    include: {
                        service: true,
                        client: true,
                    },
                },
            },
        });

        if (!working) {
            throw new NotFoundException(`Working with ID ${id} not found`);
        }

        return this.formatWorking(working);
    }

    async update(id: bigint, updateWorkingDto: UpdateWorkingDto) {
        await this.findOne(id);

        const data: any = { ...updateWorkingDto };
        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.consigneeId) data.consigneeId = BigInt(data.consigneeId);
        if (data.serviceId) data.serviceId = BigInt(data.serviceId);
        if (data.containerTypeId)
            data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);
        if (data.invoiceId) data.invoiceId = BigInt(data.invoiceId);

        const working = await this.prisma.working.update({
            where: { id },
            data,
            include: this.getIncludeOptions(),
        });

        return this.formatWorking(working);
    }

    async updateTotals(workingId: bigint) {
        const purchases = await this.prisma.workingPurchase.aggregate({
            where: { workingId },
            _sum: { netValue: true },
        });

        const sales = await this.prisma.workingSale.aggregate({
            where: { workingId },
            _sum: { netValue: true },
        });

        const purchaseTotal = purchases._sum.netValue || 0;
        const saleTotal = sales._sum.netValue || 0;
        const profitLoss = Number(saleTotal) - Number(purchaseTotal);

        const working = await this.prisma.working.update({
            where: { id: workingId },
            data: {
                purchaseTotal,
                saleTotal,
                profitLoss,
            },
        });

        return this.formatWorking(working);
    }

    async duplicate(id: bigint, userId: bigint) {
        const existingWorking = await this.prisma.working.findUnique({
            where: { id },
            include: { workingAdditionalData: true },
        });

        if (!existingWorking) {
            throw new NotFoundException(`Working with ID ${id} not found`);
        }

        // Clone additional data if exists
        let additionalDataId = null;
        if (existingWorking.workingAdditionalData) {
            const { id, ...additionalData } = existingWorking.workingAdditionalData;
            const createdAdditional = await this.prisma.workingAdditionalData.create({
                data: {
                    ...additionalData,
                    epiTranslateDate: null, // Reset dates in additional data? Maybe keep them or reset? Plan said copy. Let's keep them but maybe reset specific ones?
                    // Actually, for a new operation, these dates likely change. Let's reset them to null to be safe.
                    emptyReturn: null,
                    paidGate: null,
                    demurrage: null,
                },
            });
            additionalDataId = createdAdditional.id;
        }

        // Create new working
        const {
            id: _,
            createUserId,
            workingAdditionalDataId,
            workingAdditionalData,
            purchaseTotal,
            saleTotal,
            profitLoss,
            invoiceId,
            receptionDate,
            operationDate,
            state,
            workingNumber,
            ...workingData
        } = existingWorking;

        const newWorking = await this.prisma.working.create({
            data: {
                ...workingData,
                workingNumber: workingNumber ? `${workingNumber} (Copy)` : null,
                state: 'CREADO',
                receptionDate: new Date(),
                operationDate: null,
                workingAdditionalDataId: additionalDataId,
                createUserId: userId,
                purchaseTotal: 0,
                saleTotal: 0,
                profitLoss: 0,
            },
            include: this.getIncludeOptions(),
        });

        // Add initial sale if service exists (replicating create logic)
        if (newWorking.serviceId) {
            const service = await this.prisma.service.findUnique({
                where: { id: newWorking.serviceId },
            });

            if (service) {
                await this.createSale({
                    workingId: Number(newWorking.id),
                    serviceId: Number(service.id),
                    type: 'Service',
                    category: 'Initial',
                    netValue: Number(service.cost || 0),
                    iva: 0,
                    grossValue: Number(service.cost || 0),
                    state: 'CREADO',
                    notes: `Servicio Inicial: ${service.name}`,
                    saleOrderDate: new Date().toISOString(),
                    clientId: Number(newWorking.clientId),
                });
            }
        }

        // Fetch updated to return with totals
        const updatedWorking = await this.prisma.working.findUnique({
            where: { id: newWorking.id },
            include: this.getIncludeOptions(),
        });

        return this.formatWorking(updatedWorking);
    }

    async remove(id: bigint) {
        await this.findOne(id);
        await this.prisma.working.delete({
            where: { id },
        });
        return { message: 'Working deleted successfully' };
    }

    // Working Purchases
    async getPurchasesByWorking(workingId: bigint) {
        const purchases = await this.prisma.workingPurchase.findMany({
            where: { workingId },
            include: {
                product: {
                    include: {
                        provider: true,
                    },
                },
            },
            orderBy: { purchaseOrderDate: 'desc' },
        });

        return purchases.map((p) => this.formatPurchase(p));
    }

    async createPurchase(createDto: CreateWorkingPurchaseDto) {
        const data: any = { ...createDto };
        if (data.workingId) data.workingId = BigInt(data.workingId);
        if (data.productId) data.productId = BigInt(data.productId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.purchaseOrderDate)
            data.purchaseOrderDate = new Date(data.purchaseOrderDate);

        const purchase = await this.prisma.workingPurchase.create({
            data,
            include: {
                product: {
                    include: {
                        provider: true,
                    },
                },
            },
        });

        // Update working totals
        if (purchase.workingId) {
            await this.updateTotals(purchase.workingId);
        }

        return this.formatPurchase(purchase);
    }

    async updatePurchase(id: bigint, updateDto: UpdateWorkingPurchaseDto) {
        const data: any = { ...updateDto };
        if (data.productId) data.productId = BigInt(data.productId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.purchaseOrderDate)
            data.purchaseOrderDate = new Date(data.purchaseOrderDate);

        const purchase = await this.prisma.workingPurchase.update({
            where: { id },
            data,
            include: {
                product: {
                    include: {
                        provider: true,
                    },
                },
            },
        });

        // Update working totals
        if (purchase.workingId) {
            await this.updateTotals(purchase.workingId);
        }

        return this.formatPurchase(purchase);
    }

    async removePurchase(id: bigint) {
        const purchase = await this.prisma.workingPurchase.findUnique({
            where: { id },
        });

        if (!purchase) {
            throw new NotFoundException(`Purchase with ID ${id} not found`);
        }

        await this.prisma.workingPurchase.delete({
            where: { id },
        });

        // Update working totals
        if (purchase.workingId) {
            await this.updateTotals(purchase.workingId);
        }

        return { message: 'Purchase deleted successfully' };
    }

    // Working Sales
    async getSalesByWorking(workingId: bigint) {
        const sales = await this.prisma.workingSale.findMany({
            where: { workingId },
            include: {
                service: true,
            },
            orderBy: { saleOrderDate: 'desc' },
        });

        return sales.map((s) => this.formatSale(s));
    }

    async createSale(createDto: CreateWorkingSaleDto) {
        const data: any = { ...createDto };
        if (data.workingId) data.workingId = BigInt(data.workingId);
        if (data.serviceId) data.serviceId = BigInt(data.serviceId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        const sale = await this.prisma.workingSale.create({
            data,
            include: {
                service: true,
            },
        });

        // Update working totals
        if (sale.workingId) {
            await this.updateTotals(sale.workingId);
        }

        return this.formatSale(sale);
    }

    async updateSale(id: bigint, updateDto: UpdateWorkingSaleDto) {
        const data: any = { ...updateDto };
        if (data.serviceId) data.serviceId = BigInt(data.serviceId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        const sale = await this.prisma.workingSale.update({
            where: { id },
            data,
            include: {
                service: true,
            },
        });

        // Update working totals
        if (sale.workingId) {
            await this.updateTotals(sale.workingId);
        }

        return this.formatSale(sale);
    }

    async removeSale(id: bigint) {
        const sale = await this.prisma.workingSale.findUnique({
            where: { id },
        });

        if (!sale) {
            throw new NotFoundException(`Sale with ID ${id} not found`);
        }

        await this.prisma.workingSale.delete({
            where: { id },
        });

        // Update working totals
        if (sale.workingId) {
            await this.updateTotals(sale.workingId);
        }

        return { message: 'Sale deleted successfully' };
    }

    private getIncludeOptions() {
        return {
            client: true,
            consignee: true,
            service: true,
            containerType: true,
            charge: true,
            invoice: true,
            workingAdditionalData: true,
            createUser: {
                select: {
                    id: true,
                    name: true,
                    lastName: true,
                },
            },
        };
    }

    private formatWorking(working: any) {
        return {
            ...working,
            id: working.id.toString(),
            clientId: working.clientId?.toString(),
            consigneeId: working.consigneeId?.toString(),
            serviceId: working.serviceId?.toString(),
            containerTypeId: working.containerTypeId?.toString(),
            chargeId: working.chargeId?.toString(),
            invoiceId: working.invoiceId?.toString(),
            workingAdditionalDataId: working.workingAdditionalDataId?.toString(),
            createUserId: working.createUserId?.toString(),
            client: working.client
                ? { ...working.client, id: working.client.id.toString() }
                : null,
            consignee: working.consignee
                ? { ...working.consignee, id: working.consignee.id.toString() }
                : null,
            service: working.service
                ? { ...working.service, id: working.service.id.toString() }
                : null,
            containerType: working.containerType
                ? { ...working.containerType, id: working.containerType.id.toString() }
                : null,
            charge: working.charge
                ? { ...working.charge, id: working.charge.id.toString() }
                : null,
            invoice: working.invoice
                ? { ...working.invoice, id: working.invoice.id.toString() }
                : null,
            workingAdditionalData: working.workingAdditionalData
                ? { ...working.workingAdditionalData, id: working.workingAdditionalData.id.toString() }
                : null,
            createUser: working.createUser
                ? {
                    ...working.createUser,
                    id: working.createUser.id.toString(),
                    roleId: working.createUser.roleId?.toString(),
                }
                : null,
            workingPurchases: working.workingPurchases?.map((p: any) =>
                this.formatPurchase(p),
            ),
            workingSales: working.workingSales?.map((s: any) => this.formatSale(s)),
        };
    }

    private formatPurchase(purchase: any) {
        return {
            ...purchase,
            id: purchase.id.toString(),
            workingId: purchase.workingId?.toString(),
            productId: purchase.productId?.toString(),
            clientId: purchase.clientId?.toString(),
            product: purchase.product
                ? {
                    ...purchase.product,
                    id: purchase.product.id.toString(),
                    providerId: purchase.product.providerId?.toString(),
                    provider: purchase.product.provider
                        ? { ...purchase.product.provider, id: purchase.product.provider.id.toString() }
                        : null,
                }
                : null,
            client: purchase.client
                ? { ...purchase.client, id: purchase.client.id.toString() }
                : null,
        };
    }

    private formatSale(sale: any) {
        return {
            ...sale,
            id: sale.id.toString(),
            workingId: sale.workingId?.toString(),
            serviceId: sale.serviceId?.toString(),
            clientId: sale.clientId?.toString(),
            service: sale.service
                ? {
                    ...sale.service,
                    id: sale.service.id.toString(),
                }
                : null,
            client: sale.client
                ? { ...sale.client, id: sale.client.id.toString() }
                : null,
        };
    }
}
