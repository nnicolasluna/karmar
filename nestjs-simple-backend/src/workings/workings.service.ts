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
                    workingId: working.id,
                    typeSaleId: BigInt(0), // Placeholder or need to handle optional/null
                    netValue: Number(service.cost || 0),
                    iva: 0,
                    grossValue: Number(service.cost || 0),
                    state: 'CREADO',
                    notes: `Servicio Inicial: ${service.name}`,
                    saleOrderDate: new Date(),
                    clientId: working.clientId,
                } as any); // Cast to any to bypass DTO strictness if needed for internal call
            }
        }

        return this.formatWorking(working);
    }

    async findAll(filters?: any) {
        const where: any = {};

        if (filters?.clientId) where.clientId = BigInt(filters.clientId);
        if (filters?.startDate) {
            where.operationDate = { gte: new Date(filters.startDate) };
        }
        if (filters?.endDate) {
            where.operationDate = {
                ...where.operationDate,
                lte: new Date(filters.endDate),
            };
        }

        const workings = await this.prisma.working.findMany({
            where,
            include: this.getIncludeOptions(),
            orderBy: { operationDate: 'desc' },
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
                        typePurchase: {
                            include: {
                                provider: true,
                                categoryPurchase: true,
                            },
                        },
                        client: true,
                    },
                },
                workingSales: {
                    include: {
                        typeSale: {
                            include: {
                                categorySale: true,
                            },
                        },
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
            _sum: { grossValue: true },
        });

        const sales = await this.prisma.workingSale.aggregate({
            where: { workingId },
            _sum: { grossValue: true },
        });

        const purchaseTotal = purchases._sum.grossValue || 0;
        const saleTotal = sales._sum.grossValue || 0;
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

    async remove(id: bigint) {
        await this.findOne(id);
        await this.prisma.working.delete({
            where: { id },
        });
        return { message: 'Working deleted successfully' };
    }

    // Working Purchases
    async createPurchase(createDto: CreateWorkingPurchaseDto) {
        const data: any = { ...createDto };
        if (data.workingId) data.workingId = BigInt(data.workingId);
        if (data.typePurchaseId) data.typePurchaseId = BigInt(data.typePurchaseId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.purchaseOrderDate)
            data.purchaseOrderDate = new Date(data.purchaseOrderDate);

        const purchase = await this.prisma.workingPurchase.create({
            data,
            include: {
                typePurchase: {
                    include: {
                        provider: true,
                        categoryPurchase: true,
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
        if (data.typePurchaseId) data.typePurchaseId = BigInt(data.typePurchaseId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.purchaseOrderDate)
            data.purchaseOrderDate = new Date(data.purchaseOrderDate);

        const purchase = await this.prisma.workingPurchase.update({
            where: { id },
            data,
            include: {
                typePurchase: {
                    include: {
                        provider: true,
                        categoryPurchase: true,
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
    async createSale(createDto: CreateWorkingSaleDto) {
        const data: any = { ...createDto };
        if (data.workingId) data.workingId = BigInt(data.workingId);
        if (data.typeSaleId) data.typeSaleId = BigInt(data.typeSaleId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        const sale = await this.prisma.workingSale.create({
            data,
            include: {
                typeSale: {
                    include: {
                        categorySale: true,
                    },
                },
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
        if (data.typeSaleId) data.typeSaleId = BigInt(data.typeSaleId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        const sale = await this.prisma.workingSale.update({
            where: { id },
            data,
            include: {
                typeSale: {
                    include: {
                        categorySale: true,
                    },
                },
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
            typePurchaseId: purchase.typePurchaseId?.toString(),
            clientId: purchase.clientId?.toString(),
            typePurchase: purchase.typePurchase
                ? {
                    ...purchase.typePurchase,
                    id: purchase.typePurchase.id.toString(),
                    providerId: purchase.typePurchase.providerId?.toString(),
                    categoryPurchaseId: purchase.typePurchase.categoryPurchaseId?.toString(),
                    provider: purchase.typePurchase.provider
                        ? { ...purchase.typePurchase.provider, id: purchase.typePurchase.provider.id.toString() }
                        : null,
                    categoryPurchase: purchase.typePurchase.categoryPurchase
                        ? { ...purchase.typePurchase.categoryPurchase, id: purchase.typePurchase.categoryPurchase.id.toString() }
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
            typeSaleId: sale.typeSaleId?.toString(),
            clientId: sale.clientId?.toString(),
            typeSale: sale.typeSale
                ? {
                    ...sale.typeSale,
                    id: sale.typeSale.id.toString(),
                    providerId: sale.typeSale.providerId?.toString(),
                    categorySaleId: sale.typeSale.categorySaleId?.toString(),
                    categorySale: sale.typeSale.categorySale
                        ? { ...sale.typeSale.categorySale, id: sale.typeSale.categorySale.id.toString() }
                        : null,
                }
                : null,
            client: sale.client
                ? { ...sale.client, id: sale.client.id.toString() }
                : null,
        };
    }
}
