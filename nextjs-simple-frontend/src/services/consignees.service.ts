import apiClient from './api';

export interface Consignee {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    contact?: string;
    notes?: string;
    companyName?: string;
    village?: string;
    city?: string;
    saleType?: string;
    turn?: string;
    economicActivity?: string;
    nitRuc?: string;
}

export const consigneesService = {
    async getAll(): Promise<Consignee[]> {
        const { data } = await apiClient.get<Consignee[]>('/consignees');
        return data;
    },

    async getById(id: string): Promise<Consignee> {
        const { data } = await apiClient.get<Consignee>(`/consignees/${id}`);
        return data;
    },

    async create(data: Omit<Consignee, 'id'>): Promise<Consignee> {
        const { data: response } = await apiClient.post<Consignee>('/consignees', data);
        return response;
    },

    async update(id: string, data: Partial<Consignee>): Promise<Consignee> {
        const { data: response } = await apiClient.patch<Consignee>(`/consignees/${id}`, data);
        return response;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/consignees/${id}`);
        return data;
    },
};
