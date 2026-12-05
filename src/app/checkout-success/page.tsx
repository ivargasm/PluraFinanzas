"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "../store/Store";
import { API_URL } from "../lib/constants";
import { BrandLogo } from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle2,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userValid, user } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const handleSuccess = async () => {
      try {
        const sessionId = searchParams.get("session_id");
        if (sessionId) {
          const params = new URLSearchParams({ session_id: sessionId });
          await fetch(`${API_URL}/payments/verify-session?${params.toString()}`, {
            method: "POST",
            credentials: "include",
          });
        }

        await userValid();

        timer = setTimeout(() => {
          router.push("/dashboard");
        }, 3500);
      } catch (error) {
        console.error("Error al refrescar datos:", error);
        timer = setTimeout(() => {
          router.push("/dashboard");
        }, 3500);
      } finally {
        setLoading(false);
      }
    };

    void handleSuccess();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [searchParams, userValid, router]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link href="/">
          <BrandLogo size="sm" />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card shadow-xl p-7 sm:p-8 text-center space-y-6">
          <div className="flex justify-center">
            {loading ? (
              <div className="w-16 h-16 rounded-2xl bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-mint-tint text-mint-ink flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-display font-bold text-foreground">
              {loading
                ? "Activando tu cuenta..."
                : "¡Bienvenido a PluraFinanzas Premium!"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {loading
                ? "Estamos verificando tu pago con Stripe."
                : `Tu plan ${user?.plan === "premium" ? "Premium" : "actualizado"} ya está listo. Te redirigiremos automáticamente en unos segundos.`}
            </p>
          </div>

          <div className="text-left p-4 rounded-xl bg-surface-elevated/60 border border-border/60 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-teal dark:text-fresh-mint" />
              Desbloqueado en tu cuenta
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-foreground">
              {[
                "Bot de Telegram con escaneo OCR de tickets",
                "Reportes avanzados y tendencias de 6 meses",
                "Sugerencias automáticas de ahorro",
                "Workspaces y miembros ilimitados",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-fresh-mint shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button asChild variant="coral" size="lg" className="w-full">
            <Link href="/dashboard">
              Ir a mi Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
          Cargando...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
