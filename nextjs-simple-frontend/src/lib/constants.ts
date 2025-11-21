export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    DASHBOARD: '/dashboard',
    USERS: '/users',
    PRODUCTS: '/products',
} as const;

export const ROLES = {
    USER: 'USER',
    ADMIN: 'ADMIN',
} as const;
