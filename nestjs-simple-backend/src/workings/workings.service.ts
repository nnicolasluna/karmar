import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import * as ExcelJS from 'exceljs';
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
        const { additionalData, workingSales = [], ...workingData } = createWorkingDto;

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
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.consigneeId) data.consigneeId = BigInt(data.consigneeId);
        if (data.invoiceId) data.invoiceId = BigInt(data.invoiceId);

        // Auto-generate working number if not provided
        if (!data.workingNumber) {
            data.workingNumber = await this.generateWorkingNumber();
        }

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

        // Create WorkingSales if provided
        if (workingSales.length > 0) {
            for (const saleData of workingSales) {
                await this.createSale({
                    ...saleData,
                    workingId: Number(working.id),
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

        // Date filters (now on WorkingSale - filter workings that have at least one sale matching criteria)
        const workingSaleWhere: any = {};
        if (filters?.startDate) {
            workingSaleWhere.operationDate = { gte: new Date(filters.startDate) };
        }
        if (filters?.endDate) {
            workingSaleWhere.operationDate = {
                ...workingSaleWhere.operationDate,
                lte: new Date(filters.endDate),
            };
        }
        if (filters?.receptionDate) {
            const date = new Date(filters.receptionDate);
            const nextDate = new Date(date);
            nextDate.setDate(date.getDate() + 1);

            workingSaleWhere.receptionDate = {
                gte: date,
                lt: nextDate,
            };
        }

        if (Object.keys(workingSaleWhere).length > 0) {
            where.workingSales = {
                some: workingSaleWhere,
            };
        }

        // Text filters (partial match)
        if (filters?.workingNumber) {
            where.workingNumber = { contains: filters.workingNumber };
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
            orderBy: [{ id: 'desc' }],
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
        const existingWorking = await this.prisma.working.findUnique({
            where: { id },
        });

        if (!existingWorking) {
            throw new NotFoundException(`Working with ID ${id} not found`);
        }

        const { workingSales, ...workingData } = updateWorkingDto;

        const data: any = { ...workingData };
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.consigneeId) data.consigneeId = BigInt(data.consigneeId);
        if (data.invoiceId) data.invoiceId = BigInt(data.invoiceId);

        // Update WorkingSales if provided (replace all)
        if (workingSales && workingSales.length > 0) {
            // Delete existing sales
            await this.prisma.workingSale.deleteMany({
                where: { workingId: id },
            });

            // Create new sales
            for (const saleData of workingSales) {
                await this.createSale({
                    ...saleData,
                    workingId: Number(id),
                });
            }
        }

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
            include: { 
                workingAdditionalData: true,
            },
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
                    epiTranslateDate: null,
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
            state,
            workingNumber,
            ...workingData
        } = existingWorking;

        const newWorking = await this.prisma.working.create({
            data: {
                ...workingData,
                workingNumber: await this.generateWorkingNumber(),
                state: 'CREADO',
                workingAdditionalDataId: additionalDataId,
                createUserId: userId,
                purchaseTotal: 0,
                saleTotal: 0,
                profitLoss: 0,
            },
            include: this.getIncludeOptions(),
        });

        // Note: WorkingSales are NOT duplicated - user will need to add services manually

        return this.formatWorking(newWorking);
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
            orderBy: { id: 'desc' },
        });

        return sales.map((s) => this.formatSale(s));
    }

    async createSale(createDto: CreateWorkingSaleDto) {
        const data: any = { ...createDto };
        if (data.workingId) data.workingId = BigInt(data.workingId);
        if (data.serviceId) data.serviceId = BigInt(data.serviceId);
        if (data.clientId) data.clientId = BigInt(data.clientId);
        if (data.containerTypeId) data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);

        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        // Calculate storage automatically
        if (data.receptionDate && data.operationDate) {
            data.storage = this.calculateStorageDays(data.receptionDate, data.operationDate);
        }

        // Handle storage cost fields - ensure proper decimal conversion
        if (data.storageCostDay !== undefined && data.storageCostDay !== null) {
            data.storageCostDay = Number(data.storageCostDay);
        }
        if (data.totalStorageCost !== undefined && data.totalStorageCost !== null) {
            data.totalStorageCost = Number(data.totalStorageCost);
        }

        const sale = await this.prisma.workingSale.create({
            data,
            include: {
                service: true,
                client: true,
                containerType: true,
                charge: true,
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
        if (data.containerTypeId) data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);

        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.saleOrderDate) data.saleOrderDate = new Date(data.saleOrderDate);

        // Recalculate storage if dates are being updated
        // Need to get existing sale to check if we need to recalculate
        const existingSale = await this.prisma.workingSale.findUnique({ where: { id } });
        const receptionDate = data.receptionDate || existingSale?.receptionDate;
        const operationDate = data.operationDate || existingSale?.operationDate;
        
        if (receptionDate && operationDate) {
            data.storage = this.calculateStorageDays(receptionDate, operationDate);
        }

        // Handle storage cost fields if provided - ensure proper decimal conversion
        if (data.storageCostDay !== undefined && data.storageCostDay !== null) {
            data.storageCostDay = Number(data.storageCostDay);
        }
        if (data.totalStorageCost !== undefined && data.totalStorageCost !== null) {
            data.totalStorageCost = Number(data.totalStorageCost);
        }

        const sale = await this.prisma.workingSale.update({
            where: { id },
            data,
            include: {
                service: true,
                client: true,
                containerType: true,
                charge: true,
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
            invoice: true,
            workingAdditionalData: true,
            workingPurchases: {
                include: {
                    product: {
                        include: {
                            provider: true,
                        },
                    },
                },
            },
            workingSales: {
                include: {
                    service: true,
                    client: true,
                    containerType: true,
                    charge: true,
                },
            },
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
            id: working.id.toString(),
            workingNumber: working.workingNumber,
            ship: working.ship,
            clientId: working.clientId?.toString(),
            consigneeId: working.consigneeId?.toString(),
            destiny: working.destiny,
            blBooking: working.blBooking,
            state: working.state,
            purchaseTotal: working.purchaseTotal,
            saleTotal: working.saleTotal,
            profitLoss: working.profitLoss,
            invoiceId: working.invoiceId?.toString(),
            workingAdditionalDataId: working.workingAdditionalDataId?.toString(),
            createUserId: working.createUserId?.toString(),
            client: working.client
                ? { 
                    id: working.client.id.toString(),
                    name: working.client.name,
                    country: working.client.country,
                    contact: working.client.contact,
                    phone: working.client.phone,
                    email: working.client.email,
                }
                : null,
            consignee: working.consignee
                ? { 
                    id: working.consignee.id.toString(),
                    name: working.consignee.name,
                    address: working.consignee.address,
                    phone: working.consignee.phone,
                    email: working.consignee.email,
                    contact: working.consignee.contact,
                    notes: working.consignee.notes,
                }
                : null,
            invoice: working.invoice
                ? { 
                    id: working.invoice.id.toString(),
                    invoiceNumber: working.invoice.invoiceNumber,
                    netValue: working.invoice.netValue,
                    iva: working.invoice.iva,
                    grossValue: working.invoice.grossValue,
                    issueDate: working.invoice.issueDate,
                    payDate: working.invoice.payDate,
                    state: working.invoice.state,
                    word: working.invoice.word,
                    totalWorkingPurchase: working.invoice.totalWorkingPurchase,
                    totalWorkingSale: working.invoice.totalWorkingSale,
                    expirationDate: working.invoice.expirationDate,
                }
                : null,
            workingAdditionalData: working.workingAdditionalData
                ? { 
                    id: working.workingAdditionalData.id.toString(),
                    epiTranslateDate: working.workingAdditionalData.epiTranslateDate,
                    emptyReturn: working.workingAdditionalData.emptyReturn,
                    paidGate: working.workingAdditionalData.paidGate,
                    demurrage: working.workingAdditionalData.demurrage,
                }
                : null,
            createUser: working.createUser
                ? {
                    id: working.createUser.id.toString(),
                    name: working.createUser.name,
                    lastName: working.createUser.lastName,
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
        };
    }

    private formatSale(sale: any) {
        return {
            ...sale,
            id: sale.id.toString(),
            workingId: sale.workingId?.toString(),
            serviceId: sale.serviceId?.toString(),
            clientId: sale.clientId?.toString(),
            containerTypeId: sale.containerTypeId?.toString(),
            chargeId: sale.chargeId?.toString(),
            service: sale.service
                ? {
                    ...sale.service,
                    id: sale.service.id.toString(),
                    chargeId: sale.service.chargeId?.toString(),
                }
                : null,
            client: sale.client
                ? { ...sale.client, id: sale.client.id.toString() }
                : null,
            containerType: sale.containerType
                ? {
                    ...sale.containerType,
                    id: sale.containerType.id.toString(),
                }
                : null,
            charge: sale.charge
                ? {
                    ...sale.charge,
                    id: sale.charge.id.toString(),
                }
                : null,
        };
    }

    private async generateWorkingNumber(): Promise<string> {
        const lastWorking = await this.prisma.working.findFirst({
            where: {
                workingNumber: {
                    not: null,
                },
            },
            orderBy: {
                id: 'desc',
            },
        });

        if (!lastWorking || !lastWorking.workingNumber) {
            return 'WA0001';
        }

        const lastNumber = lastWorking.workingNumber;
        // Expected format: WA0001
        const match = lastNumber.match(/^([A-Z]+)(\d+)$/);

        if (!match) {
            // Fallback if format doesn't match
            return 'WA0001';
        }

        let prefix = match[1];
        let number = parseInt(match[2], 10);

        number++;

        if (number > 9999) {
            number = 1;
            prefix = this.incrementPrefix(prefix);
        }

        return `${prefix}${number.toString().padStart(4, '0')}`;
    }

    private incrementPrefix(prefix: string): string {
        // Simple increment for 2-letter prefix: WA -> WB -> WC ... -> WZ -> XA ...
        // For this specific requirement: WA -> WB
        // Let's implement a generic incrementer for the last character
        const chars = prefix.split('');
        let i = chars.length - 1;

        while (i >= 0) {
            if (chars[i] === 'Z') {
                chars[i] = 'A';
                i--;
            } else {
                chars[i] = String.fromCharCode(chars[i].charCodeAt(0) + 1);
                return chars.join('');
            }
        }

        // If we overflowed (e.g. ZZ -> AAA), add 'A' to start
        return 'A' + chars.join('');
    }

    private calculateStorageDays(receptionDate: Date, operationDate: Date): string {
        const diffTime = operationDate.getTime() - receptionDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return `${diffDays} días`;
    }

}

