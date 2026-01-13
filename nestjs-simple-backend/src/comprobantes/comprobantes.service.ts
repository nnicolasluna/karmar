import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class ComprobantesService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Obtiene todos los workings en estado FINALIZADO
     * Este método está específicamente diseñado para el módulo de comprobantes
     */
    async getComprobantesFinalizados() {
        const workings = await this.prisma.working.findMany({
            where: {
                state: 'FINALIZADO',
            },
            include: {
                client: {
                    select: {
                        id: true,
                        name: true,
                        contact: true,
                        email: true,
                    },
                },
                consignee: {
                    select: {
                        id: true,
                        name: true,
                        contact: true,
                    },
                },
                workingAdditionalData: true,
                createUser: {
                    select: {
                        id: true,
                        name: true,
                        lastName: true,
                        email: true,
                    },
                },
                workingPurchases: {
                    include: {
                        product: true,
                    },
                },
                workingSales: {
                    include: {
                        service: {
                            select: {
                                id: true,
                                name: true,
                                description: true,
                            },
                        },
                        containerType: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        charge: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        client: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: [
                { id: 'desc' },
            ],
        });

        return workings.map((working) => this.formatWorking(working));
    }

    /**
     * Obtiene un comprobante específico por ID
     * Solo retorna el working si está en estado FINALIZADO
     */
    async getComprobanteById(id: bigint) {
        const working = await this.prisma.working.findFirst({
            where: {
                id,
                state: 'FINALIZADO',
            },
            include: {
                client: true,
                consignee: true,
                workingAdditionalData: true,
                createUser: {
                    select: {
                        id: true,
                        name: true,
                        lastName: true,
                        email: true,
                    },
                },
                workingPurchases: {
                    include: {
                        product: true,
                    },
                },
                workingSales: {
                    include: {
                        service: true,
                        containerType: true,
                        charge: true,
                        client: true,
                    },
                },
            },
        });

        if (!working) {
            return null;
        }

        return this.formatWorking(working);
    }

    /**
     * Formatea el working para la respuesta
     */
    private formatWorking(working: any) {
        return {
            ...working,
            id: working.id.toString(),
            clientId: working.clientId?.toString(),
            consigneeId: working.consigneeId?.toString(),
            invoiceId: working.invoiceId?.toString(),
            createUserId: working.createUserId?.toString(),
            workingAdditionalDataId: working.workingAdditionalDataId?.toString(),
            client: working.client
                ? {
                    ...working.client,
                    id: working.client.id.toString(),
                }
                : null,
            consignee: working.consignee
                ? {
                    ...working.consignee,
                    id: working.consignee.id.toString(),
                }
                : null,
            service: null,
            workingAdditionalData: working.workingAdditionalData
                ? {
                    ...working.workingAdditionalData,
                    id: working.workingAdditionalData.id.toString(),
                }
                : null,
            createUser: working.createUser
                ? {
                    ...working.createUser,
                    id: working.createUser.id.toString(),
                }
                : null,
            workingPurchases: working.workingPurchases?.map((purchase: any) => ({
                ...purchase,
                id: purchase.id.toString(),
                workingId: purchase.workingId.toString(),
                productId: purchase.productId?.toString(),
                clientId: purchase.clientId?.toString(),
                product: purchase.product
                    ? {
                        ...purchase.product,
                        id: purchase.product.id.toString(),
                        providerId: purchase.product.providerId?.toString(),
                    }
                    : null,
                client: null,
            })),
            workingSales: working.workingSales?.map((sale: any) => ({
                ...sale,
                id: sale.id.toString(),
                workingId: sale.workingId.toString(),
                serviceId: sale.serviceId?.toString(),
                containerTypeId: sale.containerTypeId?.toString(),
                chargeId: sale.chargeId?.toString(),
                clientId: sale.clientId?.toString(),
                service: sale.service
                    ? {
                        ...sale.service,
                        id: sale.service.id.toString(),
                    }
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
                client: sale.client
                    ? {
                        ...sale.client,
                        id: sale.client.id.toString(),
                    }
                    : null,
            })),
        };
    }
}
