import apiClient from './api';
import type { Role } from '@/types/auth';

export interface CreateRoleData {
    name: string;
    accessPrivileges: string[];
    actions: string[];
}

export interface UpdateRoleData extends Partial<CreateRoleData> { }

export const rolesService = {
    async getAll(): Promise<Role[]> {
        const { data } = await apiClient.get<Role[]>('/roles');
        return data;
    },

    async getById(id: string | number): Promise<Role> {
        const { data } = await apiClient.get<Role>(`/roles/${id}`);
        return data;
    },

    async create(roleData: CreateRoleData): Promise<Role> {
        const { data } = await apiClient.post<Role>('/roles', roleData);
        return data;
    },

    async update(id: string | number, roleData: UpdateRoleData): Promise<Role> {
        const { data } = await apiClient.patch<Role>(`/roles/${id}`, roleData);
        return data;
    },

    async delete(id: string | number): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/roles/${id}`);
        return data;
    },
};
