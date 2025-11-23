import apiClient from './api';

export interface Charge {
    id: string;
    name: string;
    description?: string;
    notes?: string;
}

export const chargesService = {
    async findAll(): Promise<Charge[]> {
        const { data } = await apiClient.get<Charge[]>('/charges');
        return data;
    },

    async create(data: Omit<Charge, 'id'>): Promise<Charge> {
        const { data: response } = await apiClient.post<Charge>('/charges', data);
        return response;
    },

    async update(id: string, data: Partial<Charge>): Promise<Charge> {
        const { data: response } = await apiClient.patch<Charge>(`/charges/${id}`, data);
        return response;
    },

    async remove(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/charges/${id}`);
        return data;
    }
};
