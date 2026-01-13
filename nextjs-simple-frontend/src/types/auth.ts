export interface Role {
    id: string;
    name: string;
    accessPrivileges: string[];
    actions: string[];
}

export interface User {
    id: string;
    email: string;
    name: string;
    lastName: string;
    position?: string;
    roleId?: string;
    phone?: string;
    identificationNumber?: string;
    role: Role | null;
}

export interface LoginCredentials {
    email: string;
    password: string;
}


export interface RegisterData {
    email: string;
    password: string;
    name: string;
    lastName?: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}
