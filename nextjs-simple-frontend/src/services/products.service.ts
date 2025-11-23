import apiClient from './api';
import type { Product, CreateProductData, UpdateProductData } from '@/types/product';

export const productsService = {
    async getAll(activeOnly?: boolean, providerId?: string): Promise<Product[]> {
        const params: any = {};
        if (activeOnly) params.activeOnly = 'true';
        if (providerId) params.providerId = providerId;

        const { data } = await apiClient.get<Product[]>('/products', { params });
        return data;
    },

    async getById(id: string): Promise<Product> {
        const { data } = await apiClient.get<Product>(`/products/${id}`);
        return data;
    },

    async create(productData: CreateProductData): Promise<Product> {
        const { data } = await apiClient.post<Product>('/products', productData);
        return data;
    },

    async update(id: string, productData: UpdateProductData): Promise<Product> {
        const { data } = await apiClient.patch<Product>(`/products/${id}`, productData);
        return data;
    },

    async delete(id: string): Promise<{ message: string }> {
        const { data } = await apiClient.delete<{ message: string }>(`/products/${id}`);
        return data;
    },
};
