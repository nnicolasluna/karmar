import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getStats() {
        // Get workings count by state
        const workingsByState = await this.prisma.working.groupBy({
            by: ['state'],
            _count: {
                id: true,
            },
        });

        // Get total workings
        const totalWorkings = await this.prisma.working.count();

        // Get financial summary
        const financialSummary = await this.prisma.working.aggregate({
            _sum: {
                purchaseTotal: true,
                saleTotal: true,
                profitLoss: true,
            },
        });

        // Get recent workings (last 5)
        const recentWorkings = await this.prisma.working.findMany({
            take: 5,
            orderBy: {
                receptionDate: 'desc',
            },
            include: {
                client: true,
                service: true,
            },
        });

        // Get top clients by number of workings
        const topClients = await this.prisma.client.findMany({
            take: 5,
            include: {
                _count: {
                    select: {
                        workings: true,
                    },
                },
            },
            orderBy: {
                workings: {
                    _count: 'desc',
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
            recentWorkings: recentWorkings.map((w) => ({
                id: w.id.toString(),
                workingNumber: w.workingNumber,
                state: w.state,
                clientName: w.client?.name || 'N/A',
                serviceName: w.service?.name || 'N/A',
                receptionDate: w.receptionDate,
                profitLoss: Number(w.profitLoss || 0),
            })),
            topClients: topClients.map((c) => ({
                id: c.id.toString(),
                name: c.name,
                workingsCount: c._count.workings,
            })),
        };
    }
}
