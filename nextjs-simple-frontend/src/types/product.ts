export interface Product {
    id: string;
    name: string;
    description: string | null;
    cost: number;
    type: string | null;
    providerId: string | null;
    provider?: any;
}

export interface CreateProductData {
    name: string;
    description?: string;
    cost: number;
    type?: string;
    providerId?: number;
}

export interface UpdateProductData {
    name?: string;
    description?: string;
    cost?: number;
    type?: string;
    providerId?: number;
}
