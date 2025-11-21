export interface Product {
    id: string;
    name: string;
    description: string | null;
    price: number;
    stock: number;
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProductData {
    name: string;
    description?: string;
    price: number;
    stock?: number;
    active?: boolean;
}

export interface UpdateProductData {
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    active?: boolean;
}
