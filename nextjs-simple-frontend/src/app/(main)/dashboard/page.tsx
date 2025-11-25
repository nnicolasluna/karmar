'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { permissions } from '@/lib/permissions';
import { dashboardService, type DashboardStats } from '@/services/dashboard.service';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HiChartBar, HiCurrencyDollar, HiTrendingUp, HiTrendingDown, HiDocumentText } from 'react-icons/hi';

const STATE_COLORS = {
    CREADO: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    EN_PROCESO: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    OBSERVADO: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    FINALIZADO: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    CANCELADO: 'bg-red-100 text-red-800 line-through dark:bg-red-900/30 dark:text-red-400',
};

export default function DashboardPage() {
    const { user } = useAuthStore();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await dashboardService.getStats();
            setStats(data);
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    const canViewFinancial = permissions.canViewFinancialData(user);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    ¡Bienvenido, {user?.name}!
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Rol: <span className="font-semibold">{user?.role?.name}</span>
                </p>
            </div>

            <div className={`grid gap-6 ${canViewFinancial ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-1'}`}>
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Workings</p>
                            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">{stats?.totalWorkings || 0}</p>
                        </div>
                        <div className="flex-shrink-0 self-start rounded-full bg-blue-100 p-3 dark:bg-blue-900/30 sm:self-center">
                            <HiDocumentText className="h-5 w-5 text-blue-600 dark:text-blue-400 sm:h-6 sm:w-6" />
                        </div>
                    </div>
                </div>

                {canViewFinancial && (
                    <>
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Ventas</p>
                                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">{formatCurrency(stats?.financialSummary.totalSales || 0)}</p>
                                </div>
                                <div className="flex-shrink-0 self-start rounded-full bg-green-100 p-3 dark:bg-green-900/30 sm:self-center">
                                    <HiCurrencyDollar className="h-5 w-5 text-green-600 dark:text-green-400 sm:h-6 sm:w-6" />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Compras</p>
                                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">{formatCurrency(stats?.financialSummary.totalPurchases || 0)}</p>
                                </div>
                                <div className="flex-shrink-0 self-start rounded-full bg-orange-100 p-3 dark:bg-orange-900/30 sm:self-center">
                                    <HiChartBar className="h-5 w-5 text-orange-600 dark:text-orange-400 sm:h-6 sm:w-6" />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Ganancia Total</p>
                                    <p className={`mt-2 text-2xl font-bold sm:text-3xl ${(stats?.financialSummary.totalProfit || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {formatCurrency(stats?.financialSummary.totalProfit || 0)}
                                    </p>
                                </div>
                                <div className={`flex-shrink-0 self-start rounded-full p-3 sm:self-center ${(stats?.financialSummary.totalProfit || 0) >= 0 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                                    {(stats?.financialSummary.totalProfit || 0) >= 0 ? <HiTrendingUp className="h-5 w-5 text-green-600 dark:text-green-400 sm:h-6 sm:w-6" /> : <HiTrendingDown className="h-5 w-5 text-red-600 dark:text-red-400 sm:h-6 sm:w-6" />}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Workings por Estado</h2>
                    <div className="mt-4 space-y-3">
                        {stats?.workingsByState.map((item) => (
                            <div key={item.state} className="flex items-center justify-between">
                                <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATE_COLORS[item.state as keyof typeof STATE_COLORS] || 'bg-gray-100 text-gray-800'}`}>{item.state}</span>
                                <span className="text-lg font-bold text-gray-900 dark:text-white">{item.count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Top 5 Clientes</h2>
                    <div className="mt-4 space-y-3">
                        {stats?.topClients.map((client, index) => (
                            <div key={client.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">{index + 1}</div>
                                    <span className="font-medium text-gray-900 dark:text-white">{client.name}</span>
                                </div>
                                <span className="text-sm text-gray-600 dark:text-gray-400">{client.workingsCount} workings</span>
                            </div>
                        ))}
                        {(!stats?.topClients || stats.topClients.length === 0) && <p className="text-sm text-gray-500 dark:text-gray-400">No hay clientes registrados</p>}
                    </div>
                </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Workings Recientes</h2>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-200 text-xs uppercase text-gray-700 dark:border-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-4 py-3">Working #</th>
                                <th className="px-4 py-3">Cliente</th>
                                <th className="px-4 py-3">Servicio</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3">Fecha</th>
                                {canViewFinancial && <th className="px-4 py-3">Ganancia</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.recentWorkings.map((working) => (
                                <tr key={working.id} className="border-b border-gray-200 dark:border-gray-700">
                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{working.workingNumber || `#${working.id.slice(0, 8)}`}</td>
                                    <td className="px-4 py-3">{working.clientName}</td>
                                    <td className="px-4 py-3">{working.serviceName}</td>
                                    <td className="px-4 py-3">
                                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATE_COLORS[working.state as keyof typeof STATE_COLORS] || 'bg-gray-100 text-gray-800'}`}>{working.state}</span>
                                    </td>
                                    <td className="px-4 py-3">{formatDate(new Date(working.receptionDate))}</td>
                                    {canViewFinancial && (
                                        <td className={`px-4 py-3 font-semibold ${working.profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                            {formatCurrency(working.profitLoss)}
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {(!stats?.recentWorkings || stats.recentWorkings.length === 0) && (
                                <tr>
                                    <td colSpan={canViewFinancial ? 6 : 5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No hay workings registrados</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
