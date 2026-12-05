"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "../../store/Store";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Eye,
  EyeOff,
  AlertCircle,
  Check,
  Sparkles,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get("invitation");
  const { registerUser, userAuth, user } = useAuthStore();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (userAuth || user) {
      router.push("/dashboard");
    }
  }, [user, userAuth, router]);

  const pwdChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    number: /[0-9]/.test(form.password),
    special: /[^A-Za-z0-9]/.test(form.password),
  };

  const validateForm = () => {
    const newErrors: string[] = [];

    if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      newErrors.push(
        "El usuario solo puede contener letras, números y guiones bajos."
      );
    }
    if (form.username.length < 3 || form.username.length > 50) {
      newErrors.push("El nombre de usuario debe tener entre 3 y 50 caracteres.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.push("El correo electrónico no es válido.");
    }
    if (form.email.length > 100) {
      newErrors.push("El correo electrónico es demasiado largo.");
    }
    if (form.password.length < 8) {
      newErrors.push("La contraseña debe tener al menos 8 caracteres.");
    }
    if (
      !pwdChecks.upper ||
      !/[a-z]/.test(form.password) ||
      !pwdChecks.number ||
      !pwdChecks.special
    ) {
      newErrors.push(
        "La contraseña debe incluir mayúscula, minúscula, número y carácter especial."
      );
    }
    if (form.password.length > 72) {
      newErrors.push("La contraseña no debe exceder 72 caracteres.");
    }
    if (form.password !== form.confirmPassword) {
      newErrors.push("Las contraseñas no coinciden.");
    }
    if (!acceptedTerms) {
      newErrors.push(
        "Debes aceptar los Términos y Condiciones y el Aviso de Privacidad."
      );
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await registerUser(
        form.username,
        form.email,
        form.password,
        invitationToken
      );
      if (result.ok) {
        router.push("/auth/login");
      } else {
        setErrors([result.error || "Error al registrar. Inténtalo nuevamente."]);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      badgeText="Gratis para empezar • Sin tarjeta"
      headline="Ordena tus gastos y comparte presupuestos sin complicaciones."
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
            Crear cuenta gratis
          </h1>
          <p className="text-sm text-muted-foreground">
            Empieza con hasta 2 workspaces y control mensual al instante.
          </p>
        </div>

        {invitationToken && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-mint-tint text-mint-ink text-xs font-medium">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Has sido invitado a unirte a un workspace compartido. Al completar tu registro quedarás conectado automáticamente.
            </span>
          </div>
        )}

        {errors.length > 0 && (
          <div
            className="p-3.5 rounded-xl bg-coral-tint text-coral-ink text-xs space-y-1"
            role="alert"
          >
            {errors.map((err, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-xs font-semibold">
              Nombre de usuario
            </Label>
            <Input
              id="username"
              placeholder="ej. carlos_finanzas"
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value.trim() })
              }
              required
              className="h-10 bg-card"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold">
              Correo electrónico
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@correo.com"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value.trim() })
              }
              required
              autoComplete="email"
              className="h-10 bg-card"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold">
              Contraseña
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 8 caracteres"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="h-10 pr-10 bg-card"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Strength pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { ok: pwdChecks.length, label: "8+ caracteres" },
                { ok: pwdChecks.upper, label: "Mayúscula" },
                { ok: pwdChecks.number, label: "Número" },
                { ok: pwdChecks.special, label: "Símbolo" },
              ].map((req) => (
                <span
                  key={req.label}
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors",
                    req.ok
                      ? "bg-mint-tint text-mint-ink"
                      : "bg-surface-elevated text-muted-foreground"
                  )}
                >
                  {req.ok && <Check className="w-3 h-3" />}
                  {req.label}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold">
              Confirmar contraseña
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Repite tu contraseña"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                required
                className="h-10 pr-10 bg-card"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={
                  showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-surface-elevated/60 border border-border/70 space-y-2">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Aviso de Privacidad Simplificado:</strong>{" "}
              Ismael Vargas Martínez (Apeninos 207A, Col. Loma Bonita, C.P. 76118, Querétaro, Qro.) tratará tus datos de registro y financieros únicamente para operar PluraFinanzas. No vendemos tus datos ni realizamos marketing de terceros. Derechos ARCO en{" "}
              <span className="font-medium text-foreground">contacto@plurafinanzas.com</span>.
            </p>
            <label
              htmlFor="terms"
              className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer select-none"
            >
              <input
                type="checkbox"
                id="terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-input accent-primary cursor-pointer"
              />
              <span className="leading-relaxed">
                Otorgo mi consentimiento expreso para el tratamiento de mis datos financieros y acepto el{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="font-semibold text-primary-teal dark:text-fresh-mint hover:underline"
                >
                  Aviso de Privacidad Integral
                </Link>{" "}
                y los{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  className="font-semibold text-primary-teal dark:text-fresh-mint hover:underline"
                >
                  Términos y Condiciones
                </Link>
                .
              </span>
            </label>
          </div>

          <Button
            type="submit"
            variant="coral"
            size="lg"
            disabled={isSubmitting}
            className="w-full mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creando cuenta...
              </>
            ) : (
              <>
                Crear cuenta gratis
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground pt-1">
          ¿Ya tienes una cuenta?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary-teal dark:text-fresh-mint hover:underline"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
