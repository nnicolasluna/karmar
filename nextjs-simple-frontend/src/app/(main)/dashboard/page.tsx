'use client';

import { useAuthStore } from '@/store/auth-store';

export default function DashboardPage() {
    const { user } = useAuthStore();

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                ¡Bienvenido, {user?.name}!
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
                Rol: <span className="font-semibold">{user?.role?.name}</span>
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Stats Cards */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Total Usuarios
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">-</p>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Total Productos
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">-</p>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Mi Rol
                    </h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                        {user?.role?.name}
                    </p>
                </div>
            </div>

            <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Inicio Rápido
                </h2>
                <ul className="mt-4 space-y-2 text-gray-600 dark:text-gray-400">
                    <li>• Explora la sección de <a href="/users" className="text-blue-600 hover:underline">Usuarios</a> para gestionar usuarios</li>
                    <li>• Revisa los <a href="/products" className="text-blue-600 hover:underline">Productos</a> disponibles</li>
                    <li>• Los usuarios ADMIN pueden crear, editar y eliminar</li>
                </ul>
            </div>
        </div>
    );
}
