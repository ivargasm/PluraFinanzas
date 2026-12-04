"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/Store";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { userAuth, authChecked, userValid } = useAuthStore();

    useEffect(() => {
        let active = true;
        const checkAuth = async () => {
            const ok = await userValid();
            if (active && !ok) {
                router.replace("/auth/login");
            }
        };
        checkAuth();
        return () => {
            active = false;
        };
    }, [router, userValid]);

    if (!authChecked) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="text-muted-foreground text-sm">Verificando sesión...</span>
            </div>
        );
    }

    return userAuth ? <>{children}</> : null;
}
