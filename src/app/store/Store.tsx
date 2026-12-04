import { create } from 'zustand';
import { login, fetchUser, logout, register } from '../lib/api';
import { API_URL } from '../lib/constants';

export interface AuthUser {
    id: number | string;
    username: string;
    email: string;
    role: string;
    plan: 'free' | 'premium' | string;
    subscription_status?: string;
    subscription_id?: string;
    subscription_ends_at?: string;
    stripe_customer_id?: string;
}

interface AuthState {
    user: AuthUser | null;
    userAuth: boolean;
    authChecked: boolean;
    url: string;
    setUser: (user: AuthUser | null) => void;
    loginUser: (email: string, password: string) => Promise<void>;
    userValid: () => Promise<boolean>;
    logout: () => Promise<void>;
    registerUser: (
        username: string,
        email: string,
        password: string,
        invitationToken?: string | null
    ) => Promise<{ ok: boolean; error?: string }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    userAuth: false,
    authChecked: false,
    url: API_URL,
    setUser: (user) => set({ user }),
    loginUser: async (email, password) => {
        await login(email, password, get().url);
        const userData = await fetchUser(get().url);
        if (!userData) {
            throw new Error('No se pudo obtener la sesión del usuario');
        }
        set({ userAuth: true, user: userData, authChecked: true });
    },
    userValid: async () => {
        const data = await fetchUser(get().url);
        if (!data) {
            set({ userAuth: false, user: null, authChecked: true });
            return false;
        }
        set({ userAuth: true, user: data, authChecked: true });
        return true;
    },
    logout: async () => {
        try {
            await logout(get().url);
        } catch (error) {
            console.error('Error al cerrar sesión', error);
        } finally {
            set({ user: null, userAuth: false, authChecked: true });
            if (typeof window !== 'undefined') {
                window.location.href = '/auth/login';
            }
        }
    },
    registerUser: async (username, email, password, invitationToken) => {
        try {
            await register(username, email, password, get().url, invitationToken);
            return { ok: true };
        } catch (error) {
            return {
                ok: false,
                error: error instanceof Error ? error.message : 'Error al registrar usuario',
            };
        }
    },
}));

if (typeof window !== 'undefined') {
    window.addEventListener('plura:unauthorized', () => {
        const currentPath = window.location.pathname;
        useAuthStore.setState({ user: null, userAuth: false, authChecked: true });
        if (!currentPath.startsWith('/auth/')) {
            window.location.href = '/auth/login';
        }
    });
}
