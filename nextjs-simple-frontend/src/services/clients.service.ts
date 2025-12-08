import apiClient from './api';

export interface Client {
    id: string;
    name: string;
    contact?: string;
    phone?: string;
    email?: string;
    address?: string;
    companyName?: string;
    village?: string;
    city?: string;
    saleType?: string;
    turn?: string;
    economicActivity?: string;
    nitRuc?: string;
}

export const clientsService = {
    async getAll(): Promise<Client[]> {
        const { data } = await apiClient.get<Client[]>('/clients');
        return data;
    },

    async getById(id: string): Promise<Client> {
        const { data } = await apiClient.get<Client>(`/clients/${id}`);
        return data;
    },

    async create(data: Omit<Client, 'id'>): Promise<Client> {
        const { data: response } = await apiClient.post<Client>('/clients', data);
        return response;
    },

    async update(id: string, data: Partial<Client>): Promise<Client> {
        const { data: response } = await apiClient.patch<Client>(`/clients/${id}`, data);
        return response;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/clients/${id}`);
        return data;
    },
};
