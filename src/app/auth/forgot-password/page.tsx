"use client";

import { useState } from "react";
import Link from "next/link";
import { forgot_password } from "../../lib/api";
import { useAuthStore } from "../../store/Store";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Mail,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { url } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!email.trim()) {
      setError("Por favor, ingresa tu correo electrónico.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await forgot_password(url, email.trim());
      const result = await res.json();
      const successMsg =
        result.message ||
        "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.";
      setMessage(successMsg);
      toast.success("Solicitud enviada", { description: successMsg });
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Error al enviar la solicitud.";
      setError(errMsg);
      toast.error("No se pudo enviar la solicitud", { description: errMsg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      badgeText="Recuperación segura"
      headline="Vuelve a acceder a tus finanzas en menos de un minuto."
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-mint-tint text-mint-ink flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
              Recuperar contraseña
            </h1>
            <p className="text-sm text-muted-foreground">
              Ingresa tu correo registrado y te enviaremos un enlace temporal de un solo uso.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {message && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-mint-tint text-mint-ink text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}
          {error && (
            <div
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-coral-tint text-coral-ink text-sm"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold">
              Correo electrónico
            </Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="email"
                type="email"
                placeholder="nombre@ejemplo.com"
                className="h-10 pl-9 bg-card"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Enviando enlace...
              </>
            ) : (
              "Enviar enlace de recuperación"
            )}
          </Button>
        </form>

        <div className="text-center pt-1">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-teal dark:text-fresh-mint hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
