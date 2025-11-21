import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'auth_token';

export interface DecodedToken {
    sub: string;
    email: string;
    role: string;
    exp: number;
    iat: number;
}

export const auth = {
    setToken(token: string) {
        Cookies.set(TOKEN_KEY, token, { expires: 7 }); // 7 days
    },

    getToken(): string | undefined {
        return Cookies.get(TOKEN_KEY);
    },

    removeToken() {
        Cookies.remove(TOKEN_KEY);
    },

    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) return false;

        try {
            const decoded = jwtDecode<DecodedToken>(token);
            return decoded.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    },

    getDecodedToken(): DecodedToken | null {
        const token = this.getToken();
        if (!token) return null;

        try {
            return jwtDecode<DecodedToken>(token);
        } catch {
            return null;
        }
    },

    isAdmin(): boolean {
        const decoded = this.getDecodedToken();
        return decoded?.role === 'ADMIN';
    },
};
