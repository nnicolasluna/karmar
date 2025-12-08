import apiClient from './api';

export interface Provider {
    id: string;
    name: string;
    contact?: string;
    address?: string;
    companyName?: string;
    village?: string;
    city?: string;
    saleType?: string;
    email?: string;
    phone?: string;
    turn?: string;
    economicActivity?: string;
    nitRuc?: string;
}

export const providersService = {
    async getAll(): Promise<Provider[]> {
        const { data } = await apiClient.get<Provider[]>('/providers');
        return data;
    },

    async getById(id: string): Promise<Provider> {
        const { data } = await apiClient.get<Provider>(`/providers/${id}`);
        return data;
    },

    async create(data: Omit<Provider, 'id'>): Promise<Provider> {
        const { data: response } = await apiClient.post<Provider>('/providers', data);
        return response;
    },

    async update(id: string, data: Partial<Provider>): Promise<Provider> {
        const { data: response } = await apiClient.patch<Provider>(`/providers/${id}`, data);
        return response;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/providers/${id}`);
        return data;
    },
};
