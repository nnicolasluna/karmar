import apiClient from './api';
import type { Service } from '@/types/service';

export const servicesService = {
    async getAll(): Promise<Service[]> {
        const { data } = await apiClient.get<Service[]>('/services');
        return data;
    },

    async getById(id: string): Promise<Service> {
        const { data } = await apiClient.get<Service>(`/services/${id}`);
        return data;
    },

    async create(data: Omit<Service, 'id'>): Promise<Service> {
        const { data: response } = await apiClient.post<Service>('/services', data);
        return response;
    },

    async update(id: string, data: Partial<Service>): Promise<Service> {
        const { data: response } = await apiClient.patch<Service>(`/services/${id}`, data);
        return response;
    },

    async delete(id: string): Promise<void> {
        await apiClient.delete(`/services/${id}`);
    },
};
