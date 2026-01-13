import apiClient from './api';
import type { Working } from '@/types/working';

export const comprobantesService = {
    /**
     * Obtiene todos los workings finalizados (comprobantes)
     * Este endpoint llama al módulo específico de comprobantes en el backend
     */
    async getAll(): Promise<Working[]> {
        const { data } = await apiClient.get<Working[]>('/comprobantes');
        return data;
    },

    /**
     * Obtiene un comprobante específico por ID
     * Solo retorna el working si está en estado FINALIZADO
     */
    async getById(id: string): Promise<Working> {
        const { data } = await apiClient.get<Working>(`/comprobantes/${id}`);
        return data;
    },
};
