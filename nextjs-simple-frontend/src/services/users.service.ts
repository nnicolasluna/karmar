import apiClient from './api';
import type { User, RegisterData } from '@/types/auth';

export const usersService = {
    async getAll(): Promise<User[]> {
        const { data } = await apiClient.get<User[]>('/users');
        return data;
    },

    async getById(id: string): Promise<User> {
        const { data } = await apiClient.get<User>(`/users/${id}`);
        return data;
    },

    async create(userData: RegisterData & { roleId?: number; phone?: string; position?: string }): Promise<User> {
        const { data } = await apiClient.post<User>('/users', userData);
        return data;
    },

    async update(id: string, userData: Partial<User> & { roleId?: number }): Promise<User> {
        const { data } = await apiClient.patch<User>(`/users/${id}`, userData);
        return data;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/users/${id}`);
        return data;
    },
};
