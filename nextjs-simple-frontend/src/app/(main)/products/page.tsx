'use client';

import { useEffect, useState } from 'react';
import { productsService } from '@/services/products.service';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types/product';

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await productsService.getAll();
            setProducts(data);
        } catch (error: any) {
            toast.error('Error al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div>Cargando...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Productos</h1>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                    <div
                        key={product.id}
                        className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                    >
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {product.name}
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                {product.description || 'Sin descripción'}
                            </p>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                    {formatCurrency(product.price)}
                                </span>
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Stock: {product.stock}
                                </span>
                            </div>
                            {product.active && (
                                <span className="mt-2 inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800 dark:bg-green-900 dark:text-green-200">
                                    Activo
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {products.length === 0 && (
                <div className="mt-6 text-center text-gray-500 dark:text-gray-400">
                    No hay productos disponibles
                </div>
            )}
        </div>
    );
}
