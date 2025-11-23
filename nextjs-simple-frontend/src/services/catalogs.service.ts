import apiClient from './api';



export interface Consignee {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    contact?: string;
    notes?: string;
}



export const catalogsService = {


    // Consignees
    async getConsignees(): Promise<Consignee[]> {
        const { data } = await apiClient.get<Consignee[]>('/catalogs/consignees');
        return data;
    },

    // Services
    async getServices(): Promise<any[]> {
        const { data } = await apiClient.get<any[]>('/catalogs/services');
        return data;
    },
};
