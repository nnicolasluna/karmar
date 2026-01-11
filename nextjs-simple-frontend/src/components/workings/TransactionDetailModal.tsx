import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { HiX } from 'react-icons/hi';
import { formatCurrency, formatDate } from '@/lib/utils';
import { WorkingSale, WorkingPurchase } from '@/types/working';

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'sale' | 'purchase';
    data: WorkingSale | WorkingPurchase | null;
    charges?: any[];
    containerTypes?: any[];
}

export default function TransactionDetailModal({
    isOpen,
    onClose,
    type,
    data,
    charges = [],
    containerTypes = [],
}: TransactionDetailModalProps) {
    if (!data) return null;

    const isSale = type === 'sale';
    const saleData = isSale ? (data as WorkingSale) : null;
    const purchaseData = !isSale ? (data as WorkingPurchase) : null;

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-[60]" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all dark:bg-gray-800">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-4 dark:border-gray-700">
                                    <Dialog.Title
                                        as="h3"
                                        className="text-lg font-medium leading-6 text-gray-900 dark:text-white"
                                    >
                                        Detalle de {isSale ? 'Servicio/Venta' : 'Compra'}
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-500 dark:hover:bg-gray-700"
                                    >
                                        <HiX className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="mt-6 space-y-6">
                                    {/* Información Principal */}
                                    <div>
                                        <h4 className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Información Principal
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="text-xs text-gray-500 dark:text-gray-400">
                                                    {isSale ? 'Servicio' : 'Producto'}
                                                </label>
                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    {isSale 
                                                        ? (saleData?.service?.name || saleData?.serviceId) 
                                                        : (purchaseData?.product?.name || purchaseData?.productId)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-500 dark:text-gray-400">Estado</label>
                                                <span className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    data.state === 'FINALIZADO' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                                    data.state === 'EN_PROCESO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                }`}>
                                                    {data.state || 'CREADO'}
                                                </span>
                                            </div>
                                            {isSale && (
                                                <>
                                                    <div>
                                                        <label className="text-xs text-gray-500 dark:text-gray-400">Tipo</label>
                                                        <p className="text-sm text-gray-900 dark:text-white">{saleData?.type || '-'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500 dark:text-gray-400">Categoría</label>
                                                        <p className="text-sm text-gray-900 dark:text-white">{saleData?.category || '-'}</p>
                                                    </div>
                                                </>
                                            )}
                                            <div>
                                                <label className="text-xs text-gray-500 dark:text-gray-400">Fecha</label>
                                                <p className="text-sm text-gray-900 dark:text-white">
                                                    {isSale 
                                                        ? (saleData?.saleOrderDate ? formatDate(saleData.saleOrderDate) : '-')
                                                        : (purchaseData?.purchaseOrderDate ? formatDate(purchaseData.purchaseOrderDate) : '-')}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Datos Operativos (Solo Ventas) */}
                                    {isSale && (
                                        <div>
                                            <h4 className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Datos Operativos
                                            </h4>
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Turno</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">{saleData?.turn || '-'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Cantidad</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">{saleData?.quantity || '-'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Peso</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">{saleData?.weight ? `${saleData.weight} kg` : '-'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Almacenamiento ({saleData?.storage || '0 días'})</label>
                                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        {(saleData?.totalStorageCost && Number(saleData.totalStorageCost) > 0) 
                                                            ? formatCurrency(Number(saleData.totalStorageCost))
                                                            : formatCurrency(0)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Carga</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">
                                                        {charges.find(c => c.id === saleData?.chargeId)?.name || '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Tipo Contenedor</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">
                                                        {containerTypes.find(c => c.id === saleData?.containerTypeId)?.name || '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Marca Contenedor</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">{saleData?.brandContainer || '-'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Fecha Recepción</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">
                                                        {saleData?.receptionDate ? formatDate(saleData.receptionDate) : '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 dark:text-gray-400">Fecha Operación</label>
                                                    <p className="text-sm text-gray-900 dark:text-white">
                                                        {saleData?.operationDate ? formatDate(saleData.operationDate) : '-'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Información Financiera */}
                                    <div>
                                        <h4 className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Información Financiera
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                                                <label className="text-xs text-gray-500 dark:text-gray-400">Valor Neto</label>
                                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                                    {formatCurrency(Number(data.netValue || 0))}
                                                </p>
                                            </div>
                                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                                                <label className="text-xs text-gray-500 dark:text-gray-400">IVA</label>
                                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                                    {formatCurrency(Number(data.iva || 0))}
                                                </p>
                                            </div>
                                            <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                                                <label className="text-xs text-blue-600 dark:text-blue-400">Valor Bruto</label>
                                                <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                                                    {formatCurrency(Number(data.grossValue || 0))}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Notas */}
                                    {data.notes && (
                                        <div>
                                            <h4 className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Notas
                                            </h4>
                                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-700/50 dark:text-gray-300">
                                                {data.notes}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <button
                                        type="button"
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                        onClick={onClose}
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
