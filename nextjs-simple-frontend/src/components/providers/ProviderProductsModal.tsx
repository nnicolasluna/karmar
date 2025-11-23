'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { productsService } from '@/services/products.service';
import type { Product } from '@/types/product';
import { formatCurrency } from '@/lib/utils';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { HiPlus, HiPencil, HiTrash, HiArrowLeft } from 'react-icons/hi';

interface ProviderProductsModalProps {
    isOpen: boolean;
    onClose: () => void;
    providerId: string;
    providerName: string;
}

const productSchema = z.object({
    name: z.string().min(1, 'El nombre es requerido'),
    description: z.string().optional(),
    cost: z.number().min(0, 'El costo debe ser mayor o igual a 0'),
    type: z.string().min(1, 'El tipo es requerido'),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function ProviderProductsModal({
    isOpen,
    onClose,
    providerId,
    providerName,
}: ProviderProductsModalProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [view, setView] = useState<'list' | 'form'>('list');
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: '',
            description: '',
            cost: 0,
            type: 'Material',
        },
    });

    useEffect(() => {
        if (isOpen && providerId) {
            loadProducts();
            setView('list');
            setEditingProduct(null);
            reset();
        }
    }, [isOpen, providerId]);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await productsService.getAll(false, providerId);
            setProducts(data);
        } catch (error) {
            console.error('Error loading products:', error);
            toast.error('Error al cargar productos');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingProduct(null);
        reset({
            name: '',
            description: '',
            cost: 0,
            type: 'Material',
        });
        setView('form');
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        reset({
            name: product.name,
            description: product.description || '',
            cost: Number(product.cost),
            type: product.type || 'Material',
        });
        setView('form');
    };

    const handleDelete = async (id: string) => {
        setDeleteConfirm({ isOpen: true, id });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.id) return;

        try {
            await productsService.delete(deleteConfirm.id);
            toast.success('Producto eliminado');
            setDeleteConfirm({ isOpen: false, id: null });
            loadProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Error al eliminar producto');
        }
    };

    const onSubmit = async (data: ProductFormData) => {
        try {
            if (editingProduct) {
                await productsService.update(editingProduct.id, {
                    ...data,
                    providerId: Number(providerId),
                });
                toast.success('Producto actualizado');
            } else {
                await productsService.create({
                    ...data,
                    providerId: Number(providerId),
                });
                toast.success('Producto creado');
            }
            loadProducts();
            setView('list');
        } catch (error) {
            console.error('Error saving product:', error);
            toast.error('Error al guardar producto');
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Productos de ${providerName}`}
            size="2xl"
        >
            {view === 'list' ? (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button
                            onClick={handleCreate}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            <HiPlus className="h-5 w-5" />
                            <span>Nuevo Producto</span>
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Nombre</th>
                                        <th className="px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Tipo</th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300">Costo</th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {products.map((product) => (
                                        <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-4 py-3 text-gray-900 dark:text-white">
                                                <div>
                                                    <div className="font-medium">{product.name}</div>
                                                    {product.description && (
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">{product.description}</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{product.type}</td>
                                            <td className="px-4 py-3 text-right text-gray-900 dark:text-white">
                                                {formatCurrency(product.cost)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleEdit(product)}
                                                        className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                        title="Editar"
                                                    >
                                                        <HiPencil className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirm({ isOpen: true, id: product.id })}
                                                        className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        title="Eliminar"
                                                    >
                                                        <HiTrash className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center text-gray-500 dark:text-gray-400">
                                                No hay productos registrados
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="flex items-center gap-2 pb-2">
                        <button
                            type="button"
                            onClick={() => setView('list')}
                            className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <HiArrowLeft className="h-5 w-5" />
                        </button>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Nombre
                            </label>
                            <input
                                type="text"
                                {...register('name')}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.name && (
                                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Tipo
                            </label>
                            <select
                                {...register('type')}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="Material">Material</option>
                                <option value="Servicio">Servicio</option>
                                <option value="Insumo">Insumo</option>
                            </select>
                            {errors.type && (
                                <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Costo
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                {...register('cost', { valueAsNumber: true })}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.cost && (
                                <p className="mt-1 text-sm text-red-600">{errors.cost.message}</p>
                            )}
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Descripción
                            </label>
                            <textarea
                                {...register('description')}
                                rows={3}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setView('list')}
                            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Guardando...' : editingProduct ? 'Actualizar' : 'Crear'}
                        </button>
                    </div>
                </form>
            )}

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Eliminar Producto"
                message="¿Está seguro de eliminar este producto? Esta acción no se puede deshacer."
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />
        </Modal>
    );
}
