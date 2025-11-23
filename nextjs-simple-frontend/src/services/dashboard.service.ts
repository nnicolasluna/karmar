import apiClient from './api';

export interface DashboardStats {
    workingsByState: Array<{
        state: string;
        count: number;
    }>;
    totalWorkings: number;
    financialSummary: {
        totalPurchases: number;
        totalSales: number;
        totalProfit: number;
    };
    recentWorkings: Array<{
        id: string;
        workingNumber: string | null;
        state: string;
        clientName: string;
        serviceName: string;
        receptionDate: Date;
        profitLoss: number;
    }>;
    topClients: Array<{
        id: string;
        name: string;
        workingsCount: number;
    }>;
}

class DashboardService {
    async getStats(): Promise<DashboardStats> {
        const response = await apiClient.get('/dashboard/stats');
        return response.data;
    }
}

export const dashboardService = new DashboardService();
