import apiClient from './api';
import type { LoginCredentials, RegisterData, AuthResponse, User } from '@/types/auth';

export const authService = {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
        return data;
    },

    async register(userData: RegisterData): Promise<AuthResponse> {
        const { data } = await apiClient.post<AuthResponse>('/auth/register', userData);
        return data;
    },

    async getProfile(): Promise<User> {
        const { data } = await apiClient.get<User>('/auth/profile');
        return data;
    },
};
