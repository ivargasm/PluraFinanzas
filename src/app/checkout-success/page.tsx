"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "../store/Store";
import { API_URL } from "../lib/constants";
import { Loader2, CheckCircle } from "lucide-react";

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
        }, 2000);
      } catch (error) {
        console.error("Error al refrescar datos:", error);
        timer = setTimeout(() => {
          router.push("/dashboard");
        }, 2500);
      } finally {
        setLoading(false);
      }
    };

    handleSuccess();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [searchParams, userValid, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-950 dark:to-teal-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-teal-900 rounded-lg shadow-xl p-8 max-w-md w-full text-center">
        <div className="mb-6 flex justify-center">
          {loading ? (
            <Loader2 className="w-12 h-12 text-coral-500 animate-spin" />
          ) : (
            <CheckCircle className="w-12 h-12 text-green-500" />
          )}
        </div>
        <h1 className="text-2xl font-bold text-teal-900 dark:text-white mb-3">
          {loading ? "¡Pago Exitoso!" : "¡Cuenta Activada!"}
        </h1>
        <p className="text-gray-600 dark:text-teal-200 mb-6">
          {loading
            ? "Tu plan Premium está siendo activado. Te estamos redirigiendo al dashboard..."
            : `Tu plan ${user?.plan === "premium" ? "Premium" : "Gratuito"} está listo. Redirigiendo...`}
        </p>
        <div className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg text-sm">
          {loading ? "Cargando tu cuenta..." : "Finalizando..."}
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Cargando...
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
