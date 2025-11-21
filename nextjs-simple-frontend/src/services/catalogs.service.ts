import apiClient from './api';

export interface Charge {
    id: string;
    name: string;
    description?: string;
    notes?: string;
}

export interface Consignee {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    contact?: string;
    notes?: string;
}

export interface ContainerType {
    id: string;
    name: string;
    description?: string;
    material?: string;
    dimensions?: string;
    notes?: string;
}

export const catalogsService = {
    // Charges
    async getCharges(): Promise<Charge[]> {
        const { data } = await apiClient.get<Charge[]>('/catalogs/charges');
        return data;
    },

    async createCharge(data: Omit<Charge, 'id'>): Promise<Charge> {
        const { data: response } = await apiClient.post<Charge>('/catalogs/charges', data);
        return response;
    },

    async updateCharge(id: string, data: Partial<Charge>): Promise<Charge> {
        const { data: response } = await apiClient.patch<Charge>(`/catalogs/charges/${id}`, data);
        return response;
    },

    async deleteCharge(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/catalogs/charges/${id}`);
        return data;
    },

    // Consignees
    async getConsignees(): Promise<Consignee[]> {
        const { data } = await apiClient.get<Consignee[]>('/catalogs/consignees');
        return data;
    },

    // Container Types
    async getContainerTypes(): Promise<ContainerType[]> {
        const { data } = await apiClient.get<ContainerType[]>('/catalogs/container-types');
        return data;
    },

    // Services
    async getServices(): Promise<any[]> {
        const { data } = await apiClient.get<any[]>('/catalogs/services');
        return data;
    },
};
