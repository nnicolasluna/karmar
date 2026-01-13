'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { useAuthStore } from '@/store/auth-store';
import { authService } from '@/services/auth.service';
import { PermissionGuard } from '@/components/guards/PermissionGuard';
import {
    HiHome,
    HiUsers,
    HiUserGroup,
    HiOfficeBuilding,
    HiTruck,
    HiShieldCheck,
    HiMenu,
    HiX,
    HiLogout,
    HiCollection,
} from 'react-icons/hi';
import { FaBox, FaWarehouse, FaFileInvoiceDollar, FaFileInvoice } from 'react-icons/fa';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, setUser, logout } = useAuthStore();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!auth.isAuthenticated()) {
            router.push('/login');
            return;
        }

        // Load user profile with role
        authService.getProfile().then(setUser).catch(() => {
            logout();
            auth.removeToken();
            router.push('/login');
        });
    }, [router, setUser, logout]);

    const handleLogout = () => {
        logout();
        auth.removeToken();
        router.push('/login');
    };

    if (!user) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
        );
    }

    const menuItems = [
        { label: 'Inicio', href: '/dashboard', icon: HiHome, view: 'dashboard' },
        { label: 'Workings', href: '/workings', icon: FaBox, view: 'workings' },
        { label: 'Comprobantes', href: '/comprobantes', icon: FaFileInvoice, view: 'comprobantes', roleRequired: 'Administrador' },
        { label: 'Clientes', href: '/clients', icon: HiUserGroup, view: 'clients' },
        { label: 'Proveedores', href: '/providers', icon: HiTruck, view: 'providers' },
        { label: 'Consignatarios', href: '/consignees', icon: HiOfficeBuilding, view: 'consignees' },
        { label: 'Contenedores', href: '/containers', icon: FaWarehouse, view: 'containers' },
        { label: 'Productos', href: '/products', icon: FaBox, view: 'products' },
        { label: 'Cargas', href: '/charges', icon: HiCollection, view: 'charges' },
        { label: 'Servicios', href: '/services', icon: FaFileInvoiceDollar, view: 'services' },
        { label: 'Usuarios', href: '/users', icon: HiUsers, view: 'users' },
        { label: 'Roles', href: '/roles', icon: HiShieldCheck, view: 'roles' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out dark:border-gray-700 dark:bg-gray-800 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Sidebar Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700 lg:justify-center">
                    <div className="text-center">
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white lg:text-xl">
                            Sistema Karmar
                        </h1>
                        <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                            {user.role?.name}
                        </p>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 lg:hidden"
                    >
                        <HiX className="h-6 w-6" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                    {menuItems.map((item: any) => {
                        // Filter by role if roleRequired is set
                        if (item.roleRequired && user?.role?.name !== item.roleRequired) {
                            return null;
                        }

                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <PermissionGuard key={item.href} view={item.view}>
                                <Link
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${isActive
                                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    <Icon className="h-5 w-5 flex-shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            </PermissionGuard>
                        );
                    })}
                </nav>

                {/* Sidebar Footer - Logout */}
                <div className="border-t border-gray-200 p-3 dark:border-gray-700">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                        <HiLogout className="h-5 w-5" />
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex min-h-screen flex-1 flex-col">
                {/* Top Navbar */}
                <header className="sticky top-0 z-20 border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:px-6 lg:py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 lg:hidden"
                            >
                                <HiMenu className="h-6 w-6" />
                            </button>
                            <div>
                                <h2 className="text-base font-semibold text-gray-900 dark:text-white lg:text-lg">
                                    {user.name} {user.lastName}
                                </h2>
                                <p className="text-xs text-gray-600 dark:text-gray-400 lg:text-sm">
                                    {user.email}
                                </p>
                            </div>
                        </div>
                        {/* Desktop Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="hidden rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 lg:block"
                        >
                            Cerrar Sesión
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-6">{children}</main>
            </div>
        </div>
    );
}
