import apiClient from './api';

export interface ContainerType {
    id: string;
    name: string;
    description?: string;
    material?: string;
    dimensions?: string;
    notes?: string;
}

export const containerTypesService = {
    getAll: async () => {
        const response = await apiClient.get<ContainerType[]>('/container-types');
        return response.data;
    },

    getById: async (id: string) => {
        const response = await apiClient.get<ContainerType>(`/container-types/${id}`);
        return response.data;
    },

    create: async (data: Omit<ContainerType, 'id'>) => {
        const response = await apiClient.post<ContainerType>('/container-types', data);
        return response.data;
    },

    update: async (id: string, data: Partial<ContainerType>) => {
        const response = await apiClient.patch<ContainerType>(`/container-types/${id}`, data);
        return response.data;
    },

    delete: async (id: string) => {
        const response = await apiClient.delete(`/container-types/${id}`);
        return response.data;
    }
};
