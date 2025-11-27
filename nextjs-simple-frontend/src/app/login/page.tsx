'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { auth } from '@/lib/auth';
import { useAuthStore } from '@/store/auth-store';
import type { LoginCredentials } from '@/types/auth';

export default function LoginPage() {
    const router = useRouter();
    const { setUser } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginCredentials>();

    const onSubmit = async (data: LoginCredentials) => {
        setIsLoading(true);
        try {
            const response = await authService.login(data);
            auth.setToken(response.access_token);
            setUser(response.user);
            toast.success('¡Bienvenido!');
            router.push('/dashboard');
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error al iniciar sesión';
            toast.error(typeof errorMessage === 'string' ? errorMessage : 'Error al iniciar sesión');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full flex-col overflow-hidden bg-gray-50 dark:bg-gray-900 lg:grid lg:grid-cols-2">
            {/* Left Side - Branding */}
            <div className="relative hidden h-full flex-col items-center justify-center bg-gradient-to-br from-teal-600 via-blue-600 to-violet-700 p-12 text-white lg:flex">
                <div className="absolute inset-0  opacity-20"></div>
                <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="mb-8 rounded-2xl bg-white/50 p-8 shadow-2xl backdrop-blur-sm">
                        <img
                            src="/logo-karmar-fondo.png"
                            alt="Karmar Logo"
                            className="w-96 object-contain mix-blend-multiply"
                        />
                    </div>
                    <h2 className="text-4xl font-bold tracking-tight text-white drop-shadow-md">
                        Karmar
                    </h2>
                    <p className="mt-4 max-w-md text-lg text-blue-100 drop-shadow">
                        Soluciones logísticas marítimas integrales.
                    </p>
                </div>
                {/* Decorative circles - Maritime theme */}
                <div className="absolute bottom-0 left-0 h-64 w-64 -translate-x-1/2 translate-y-1/2 rounded-full bg-teal-400 opacity-20 blur-3xl"></div>
                <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/2 rounded-full bg-violet-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-gray-50 p-8 dark:bg-gray-900">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        {/* Mobile Logo */}
                        <img
                            src="/logo-karmar-fondo.png"
                            alt="Karmar Logo"
                            className="mx-auto mb-6 h-16 w-auto lg:hidden"
                        />
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Bienvenido de nuevo
                        </h1>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            Ingresa tus credenciales para acceder al sistema
                        </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Email o Usuario
                                </label>
                                <div className="mt-1">
                                    <input
                                        id="email"
                                        type="text"
                                        {...register('email', { required: 'Email o usuario es requerido' })}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                                        placeholder="nombre@empresa.com o usuario"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email?.message}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Contraseña
                                </label>
                                <div className="mt-1">
                                    <input
                                        id="password"
                                        type="password"
                                        {...register('password', { required: 'Contraseña es requerida' })}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                                        placeholder="••••••••"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-sm text-red-600">{errors.password?.message}</p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex w-full justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            >
                                {isLoading ? (
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                ) : (
                                    'Iniciar Sesión'
                                )}
                            </button>
                        </form>

                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="bg-white px-2 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                        Credenciales de prueba
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-3 text-center text-xs text-gray-500 dark:text-gray-400">
                                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                    <span className="font-semibold">Admin:</span> admin@example.com / admin123
                                </div>
                                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                    <span className="font-semibold">Usuario:</span> user@example.com / user123
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
