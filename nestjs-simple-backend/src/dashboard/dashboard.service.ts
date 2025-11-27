import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getStats() {
        // Calculate date 30 days ago
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Get workings count by state (last 30 days)
        const workingsByState = await this.prisma.working.groupBy({
            by: ['state'],
            where: {
                workingSales: {
                    some: {
                        receptionDate: {
                            gte: thirtyDaysAgo,
                        },
                    },
                },
            },
            _count: {
                id: true,
            },
        });

        // Get total workings (last 30 days)
        const totalWorkings = await this.prisma.working.count({
            where: {
                workingSales: {
                    some: {
                        receptionDate: {
                            gte: thirtyDaysAgo,
                        },
                    },
                },
            },
        });

        // Get financial summary (last 30 days)
        const financialSummary = await this.prisma.working.aggregate({
            where: {
                workingSales: {
                    some: {
                        receptionDate: {
                            gte: thirtyDaysAgo,
                        },
                    },
                },
            },
            _sum: {
                purchaseTotal: true,
                saleTotal: true,
                profitLoss: true,
            },
        });

        // Get recent workings (last 5 from last 30 days)
        const recentWorkings = await this.prisma.working.findMany({
            where: {
                workingSales: {
                    some: {
                        receptionDate: {
                            gte: thirtyDaysAgo,
                        },
                    },
                },
            },
            take: 5,
            orderBy: {
                id: 'desc',
            },
            include: {
                client: true,
                workingSales: {
                    include: {
                        service: true,
                    },
                    take: 1, // Get at least one sale to show service info
                },
            },
        });

        // Get top clients by number of workings (last 30 days)
        const topClients = await this.prisma.client.findMany({
            take: 5,
            include: {
                _count: {
                    select: {
                        workings: {
                            where: {
                                workingSales: {
                                    some: {
                                        receptionDate: {
                                            gte: thirtyDaysAgo,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                workings: {
                    _count: 'desc',
                },
            },
            where: {
                workings: {
                    some: {
                        workingSales: {
                            some: {
                                receptionDate: {
                                    gte: thirtyDaysAgo,
                                },
                            },
                        },
                    },
                },
            },
        });

        // Format response
        return {
            workingsByState: workingsByState.map((item) => ({
                state: item.state,
                count: item._count.id,
            })),
            totalWorkings,
            financialSummary: {
                totalPurchases: Number(financialSummary._sum.purchaseTotal || 0),
                totalSales: Number(financialSummary._sum.saleTotal || 0),
                totalProfit: Number(financialSummary._sum.profitLoss || 0),
            },
            recentWorkings: recentWorkings.map((w) => {
                const mainSale = w.workingSales[0];
                return {
                    id: w.id.toString(),
                    workingNumber: w.workingNumber,
                    state: w.state,
                    clientName: w.client?.name || 'N/A',
                    serviceName: mainSale?.service?.name || 'N/A',
                    receptionDate: mainSale?.receptionDate,
                    profitLoss: Number(w.profitLoss || 0),
                };
            }),
            topClients: topClients.map((c) => ({
                id: c.id.toString(),
                name: c.name,
                workingsCount: c._count.workings,
            })),
        };
    }
}
