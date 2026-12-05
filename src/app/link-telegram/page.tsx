"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";
import { API_URL } from "../lib/constants";
import {
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  Link2,
  Camera,
  BarChart3,
  MessageSquareText,
} from "lucide-react";

function LinkTelegramContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"confirm" | "loading" | "success" | "error">(
    token ? "confirm" : "error"
  );
  const [message, setMessage] = useState(
    token
      ? ""
      : "Enlace inválido o incompleto. Envía /start al bot de Telegram para obtener un enlace válido."
  );

  const handleConfirmLink = async () => {
    if (!token) return;
    setStatus("loading");

    try {
      const params = new URLSearchParams({ token });
      const res = await fetch(`${API_URL}/telegram/link?${params.toString()}`, {
        method: "POST",
        credentials: "include",
      });

      if (res.status === 401) {
        setStatus("error");
        setMessage(
          "Debes iniciar sesión primero para vincular tu cuenta de Telegram."
        );
        return;
      }

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || "Error al vincular cuenta");
      }

      setStatus("success");
      setMessage(
        "¡Tu cuenta de Telegram quedó conectada! Ya puedes registrar gastos desde el chat."
      );
    } catch (error: unknown) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : "Error al vincular cuenta"
      );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link href="/">
          <BrandLogo size="sm" />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card shadow-lg p-7 sm:p-8 text-center space-y-6">
          {status === "confirm" && (
            <>
              <div className="flex items-center justify-center gap-3">
                <BrandLogo size="md" showWordmark={false} />
                <Link2 className="w-5 h-5 text-muted-foreground" />
                <div className="w-9 h-9 rounded-xl bg-primary-teal text-white flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-display font-bold text-foreground">
                  Confirmar vinculación con Telegram
                </h1>
                <p className="text-sm text-muted-foreground">
                  Conecta este chat de Telegram con tu cuenta actual de PluraFinanzas.
                </p>
              </div>

              <div className="text-left p-4 rounded-xl bg-surface-elevated/60 border border-border/60 space-y-2.5 text-xs sm:text-sm text-foreground">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Qué podrás hacer desde el bot
                </p>
                <div className="flex items-center gap-2.5">
                  <MessageSquareText className="w-4 h-4 text-primary-teal dark:text-fresh-mint shrink-0" />
                  <span>Registrar gastos con texto natural al instante</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Camera className="w-4 h-4 text-primary-teal dark:text-fresh-mint shrink-0" />
                  <span>Escanear fotos de tickets con OCR automático</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4 text-primary-teal dark:text-fresh-mint shrink-0" />
                  <span>Consultar tu resumen del mes con /resumen</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Button onClick={handleConfirmLink} variant="coral" size="lg" className="w-full">
                  Confirmar vinculación
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                  className="w-full"
                >
                  Cancelar
                </Button>
              </div>
            </>
          )}

          {status === "loading" && (
            <div className="py-6 space-y-3">
              <Loader2 className="w-10 h-10 text-primary-teal dark:text-fresh-mint animate-spin mx-auto" />
              <h1 className="text-xl font-display font-bold text-foreground">
                Vinculando cuenta...
              </h1>
              <p className="text-sm text-muted-foreground">
                Validando tu enlace seguro con Telegram.
              </p>
            </div>
          )}

          {status === "success" && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-mint-tint text-mint-ink flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-display font-bold text-foreground">
                  ¡Vinculación completada!
                </h1>
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
              <div className="text-left p-4 rounded-xl bg-surface-elevated/60 border border-border/60 space-y-2 text-xs sm:text-sm">
                <p className="font-semibold text-foreground">Prueba enviarle al bot:</p>
                <p className="text-muted-foreground">
                  • <code className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-xs text-foreground">50 comida pizza</code>
                </p>
                <p className="text-muted-foreground">
                  • <code className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-xs text-foreground">/resumen</code> para ver tus gastos del mes
                </p>
                <p className="text-muted-foreground">
                  • Una foto de tu ticket para extraerlo automáticamente
                </p>
              </div>
              <Button onClick={() => router.push("/dashboard")} size="lg" className="w-full">
                Ir a mi Dashboard
              </Button>
            </>
          )}

          {status === "error" && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-coral-tint text-coral-ink flex items-center justify-center mx-auto">
                <XCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-display font-bold text-foreground">
                  No se pudo vincular
                </h1>
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <Button
                  onClick={() => router.push("/auth/login")}
                  variant="coral"
                  className="w-full"
                >
                  Iniciar sesión
                </Button>
                <Button
                  onClick={() => router.push("/dashboard")}
                  variant="outline"
                  className="w-full"
                >
                  Volver al Dashboard
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function LinkTelegramPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
          Cargando...
        </div>
      }
    >
      <LinkTelegramContent />
    </Suspense>
  );
}
