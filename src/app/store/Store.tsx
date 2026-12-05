import { create } from 'zustand';
import { login, fetchUser, logout, register, refreshSession } from '../lib/api';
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
    session_expires_at?: string | null;
}

function parseExpiresAt(iso?: string | null): number | null {
    if (!iso) return null;
    const ms = Date.parse(iso);
    return Number.isFinite(ms) ? ms : null;
}

interface AuthState {
    user: AuthUser | null;
    userAuth: boolean;
    authChecked: boolean;
    sessionExpiresAt: number | null;
    url: string;
    setUser: (user: AuthUser | null) => void;
    setSessionExpiresAt: (iso?: string | null) => void;
    loginUser: (email: string, password: string) => Promise<void>;
    userValid: () => Promise<boolean>;
    refreshUserSession: () => Promise<boolean>;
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
    sessionExpiresAt: null,
    url: API_URL,
    setUser: (user) =>
        set({
            user,
            sessionExpiresAt: parseExpiresAt(user?.session_expires_at),
        }),
    setSessionExpiresAt: (iso) =>
        set({ sessionExpiresAt: parseExpiresAt(iso) }),
    loginUser: async (email, password) => {
        await login(email, password, get().url);
        const userData = await fetchUser(get().url);
        if (!userData) {
            throw new Error('No se pudo obtener la sesión del usuario');
        }
        set({
            userAuth: true,
            user: userData,
            authChecked: true,
            sessionExpiresAt: parseExpiresAt(userData.session_expires_at),
        });
    },
    userValid: async () => {
        const data = await fetchUser(get().url);
        if (!data) {
            set({
                userAuth: false,
                user: null,
                authChecked: true,
                sessionExpiresAt: null,
            });
            return false;
        }
        set({
            userAuth: true,
            user: data,
            authChecked: true,
            sessionExpiresAt: parseExpiresAt(data.session_expires_at),
        });
        return true;
    },
    refreshUserSession: async () => {
        try {
            const data = await refreshSession(get().url);
            const nextExpiry = parseExpiresAt(data.session_expires_at);
            set((state) => ({
                sessionExpiresAt: nextExpiry ?? state.sessionExpiresAt,
                user: state.user
                    ? { ...state.user, session_expires_at: data.session_expires_at ?? state.user.session_expires_at }
                    : state.user,
            }));
            return true;
        } catch (error) {
            console.error('Error al renovar sesión:', error);
            return false;
        }
    },
    logout: async () => {
        try {
            await logout(get().url);
        } catch (error) {
            console.error('Error al cerrar sesión', error);
        } finally {
            set({
                user: null,
                userAuth: false,
                authChecked: true,
                sessionExpiresAt: null,
            });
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
        useAuthStore.setState({
            user: null,
            userAuth: false,
            authChecked: true,
            sessionExpiresAt: null,
        });
        if (!currentPath.startsWith('/auth/')) {
            window.location.href = '/auth/login';
        }
    });
}
