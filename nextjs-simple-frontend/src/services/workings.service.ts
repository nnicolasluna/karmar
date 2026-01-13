import apiClient from './api';
import type {
    Working,
    WorkingPurchase,
    WorkingSale,
    CreateWorkingData,
} from '@/types/working';

export const workingsService = {
    async getAll(filters?: any): Promise<Working[]> {
        const { data } = await apiClient.get<Working[]>('/workings', {
            params: filters,
        });
        return data;
    },

    async exportExcel(filters?: any): Promise<Blob> {
        const { data } = await apiClient.get('/workings/export/excel', {
            params: filters,
            responseType: 'blob',
        });
        return data;
    },

    async exportPdf(filters?: any): Promise<Blob> {
        const { data } = await apiClient.get('/workings/export/pdf', {
            params: filters,
            responseType: 'blob',
        });
        return data;
    },

    async getWorkingPdf(id: string): Promise<Blob> {
        const { data } = await apiClient.get(`/workings/${id}/pdf`, {
            responseType: 'blob',
        });
        return data;
    },

    async getById(id: string): Promise<Working> {
        const { data } = await apiClient.get<Working>(`/workings/${id}`);
        return data;
    },

    async create(workingData: CreateWorkingData): Promise<Working> {
        const { data } = await apiClient.post<Working>('/workings', workingData);
        return data;
    },

    async update(id: string, workingData: Partial<CreateWorkingData>): Promise<Working> {
        const { data } = await apiClient.patch<Working>(`/workings/${id}`, workingData);
        return data;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/workings/${id}`);
        return data;
    },

    async duplicate(id: string): Promise<Working> {
        const { data } = await apiClient.post<Working>(`/workings/${id}/duplicate`);
        return data;
    },

    // Purchases
    async getPurchasesByWorking(workingId: string): Promise<WorkingPurchase[]> {
        const { data } = await apiClient.get<WorkingPurchase[]>(
            `/workings/${workingId}/purchases`
        );
        return data;
    },

    async createPurchase(purchaseData: any): Promise<WorkingPurchase> {
        const { data } = await apiClient.post<WorkingPurchase>(
            '/workings/purchases',
            purchaseData
        );
        return data;
    },

    async updatePurchase(id: string, purchaseData: any): Promise<WorkingPurchase> {
        const { data } = await apiClient.patch<WorkingPurchase>(
            `/workings/purchases/${id}`,
            purchaseData
        );
        return data;
    },

    async deletePurchase(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(
            `/workings/purchases/${id}`
        );
        return data;
    },

    // Sales
    async getSalesByWorking(workingId: string): Promise<WorkingSale[]> {
        const { data } = await apiClient.get<WorkingSale[]>(
            `/workings/${workingId}/sales`
        );
        return data;
    },
    async createSale(saleData: any): Promise<WorkingSale> {
        const { data } = await apiClient.post<WorkingSale>('/workings/sales', saleData);
        return data;
    },

    async updateSale(id: string, saleData: any): Promise<WorkingSale> {
        const { data } = await apiClient.patch<WorkingSale>(
            `/workings/sales/${id}`,
            saleData
        );
        return data;
    },

    async deleteSale(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(
            `/workings/sales/${id}`
        );
        return data;
    },
};
