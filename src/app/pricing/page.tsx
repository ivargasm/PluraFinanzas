"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { PublicNavbar } from "../components/PublicNavbar";
import { PublicFooter } from "../components/PublicFooter";
import { useAuthStore } from "../store/Store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { API_URL } from "../lib/constants";
import { createCheckoutSession } from "../lib/api";
import {
  Check,
  Minus,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
} from "lucide-react";

const comparisonRows = [
  { name: "Workspaces", free: "Hasta 2", premium: "Ilimitados" },
  { name: "Miembros por workspace", free: "Hasta 2", premium: "Ilimitados" },
  { name: "Transacciones ilimitadas", free: true, premium: true },
  { name: "Categorías predeterminadas y personalizadas", free: true, premium: true },
  { name: "Presupuesto mensual y gastos fijos", free: true, premium: true },
  { name: "Bot de Telegram + Escaneo OCR de tickets", free: false, premium: true },
  { name: "Análisis y sugerencias de ahorro", free: false, premium: true },
  { name: "Reportes avanzados y tendencias de 6 meses", free: false, premium: true },
  { name: "Exportación a CSV", free: false, premium: true },
  { name: "Soporte", free: "Email", premium: "Prioritario" },
];

const faqItems = [
  {
    question: "¿Puedo cambiar o cancelar mi plan en cualquier momento?",
    answer:
      "Sí. Puedes cancelar tu suscripción desde tu perfil en cualquier momento y seguirás teniendo acceso Premium hasta el final de tu período facturado.",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer:
      "Procesamos pagos de forma segura con tarjetas de crédito y débito (Visa, Mastercard, American Express) mediante Stripe.",
  },
  {
    question: "¿Necesito tarjeta para empezar?",
    answer:
      "No. Puedes crear tu cuenta gratuita con hasta 2 workspaces y 2 miembros sin ingresar ninguna tarjeta de crédito.",
  },
  {
    question: "¿Qué pasa con mis datos si cancelo Premium?",
    answer:
      "Nunca pierdes tu historial ni tus transacciones. Simplemente volverás a los límites del plan gratuito hasta que decidas reactivar Premium.",
  },
  {
    question: "¿Cómo funciona el modelo híbrido para workspaces compartidos?",
    answer:
      "Si el dueño de un workspace tiene plan Premium, todos los miembros invitados a ese espacio desbloquean reportes, insights, Telegram y exportación CSV dentro de ese workspace sin pagar extra.",
  },
  {
    question: "¿El escaneo de tickets por Telegram funciona con cualquier supermercado?",
    answer:
      "Sí. Nuestro parser con OCR detecta los montos e ítems de tickets mexicanos y latinoamericanos y los clasifica automáticamente por categoría.",
  },
];

export default function PricingPage() {
  const { userAuth, user } = useAuthStore();
  const router = useRouter();

  const handleUpgrade = async () => {
    if (!userAuth) {
      router.push("/auth/register");
      return;
    }

    if (user?.plan === "premium") {
      toast.info("Ya tienes plan Premium activo");
      router.push("/dashboard");
      return;
    }

    try {
      const data = await createCheckoutSession(API_URL);
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        toast.error("No se pudo obtener la URL de pago");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Error al procesar el pago"
      );
    }
  };

  const handleGetStarted = () => {
    router.push(userAuth ? "/dashboard" : "/auth/register");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-14 pb-10 px-4 sm:px-6 text-center">
          <div className="max-w-2xl mx-auto space-y-3">
            <Badge variant="mint">
              <Sparkles className="w-3.5 h-3.5" />
              Sin contratos forzosos
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-foreground">
              Planes simples y transparentes
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Empieza gratis hoy. Mejora a Premium cuando necesites automatización con Telegram, OCR de tickets y reportes avanzados.
            </p>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="pb-16 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Free */}
              <div className="p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-display font-bold text-foreground">
                      Plan Gratuito
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ideal para empezar a ordenar tus gastos
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-display font-bold text-foreground tabular-nums">
                      $0
                    </span>
                    <span className="text-sm text-muted-foreground">/mes</span>
                  </div>
                  <Button
                    onClick={handleGetStarted}
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    Comenzar gratis
                  </Button>
                  <ul className="space-y-3 pt-3 text-sm text-foreground">
                    {[
                      "Hasta 2 Workspaces",
                      "Hasta 2 miembros por workspace",
                      "Transacciones ilimitadas",
                      "Categorías predeterminadas y personalizadas",
                      "Presupuesto mensual y gastos fijos",
                      "Soporte por correo",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-fresh-mint shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Premium */}
              <div className="relative p-7 rounded-2xl border-2 border-warm-coral bg-card shadow-xl flex flex-col justify-between space-y-6">
                <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-warm-coral text-white dark:text-[#0B0F13] text-xs font-bold">
                  Más popular
                </span>
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-display font-bold text-foreground">
                      Plan Premium
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Automatización total y finanzas colaborativas sin límites
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-display font-bold text-foreground tabular-nums">
                      $100 MXN
                    </span>
                    <span className="text-sm text-muted-foreground">/mes</span>
                  </div>
                  <Button
                    onClick={handleUpgrade}
                    variant="coral"
                    size="lg"
                    className="w-full"
                  >
                    {user?.plan === "premium"
                      ? "Ya tienes Premium"
                      : "Actualizar a Premium"}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <ul className="space-y-3 pt-3 text-sm text-foreground">
                    {[
                      "Workspaces ilimitados",
                      "Miembros ilimitados por workspace",
                      "Bot de Telegram (texto y fotos de tickets con OCR)",
                      "Análisis y sugerencias automáticas de ahorro",
                      "Reportes avanzados y tendencias de 6 meses",
                      "Exportación a CSV y soporte prioritario",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-fresh-mint shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Hybrid Callout */}
            <div className="p-5 rounded-2xl bg-mint-tint text-mint-ink flex items-start sm:items-center gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                <strong className="font-bold">Modelo Híbrido Inteligente:</strong>{" "}
                Si el dueño de un workspace tiene Premium, todos los miembros invitados a ese workspace disfrutan de las funciones Premium sin costo adicional.
              </p>
            </div>

            {/* Comparison Table */}
            <div className="pt-8">
              <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
                <div className="px-6 py-5 border-b border-border">
                  <h2 className="text-xl font-display font-bold text-foreground">
                    Comparativa detallada
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-surface-elevated/60">
                      <tr>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Característica
                        </th>
                        <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Gratuito
                        </th>
                        <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-primary-teal dark:text-fresh-mint">
                          Premium
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {comparisonRows.map((row) => (
                        <tr
                          key={row.name}
                          className="hover:bg-surface-elevated/40 transition-colors"
                        >
                          <td className="px-6 py-3.5 font-medium text-foreground">
                            {row.name}
                          </td>
                          <td className="px-6 py-3.5 text-center text-muted-foreground">
                            {typeof row.free === "boolean" ? (
                              row.free ? (
                                <Check className="w-4 h-4 text-fresh-mint mx-auto" />
                              ) : (
                                <Minus className="w-4 h-4 text-muted-foreground/40 mx-auto" />
                              )
                            ) : (
                              <span className="font-medium">{row.free}</span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-center font-semibold text-foreground">
                            {typeof row.premium === "boolean" ? (
                              <Check className="w-4 h-4 text-fresh-mint mx-auto" />
                            ) : (
                              <span>{row.premium}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 border-t border-border/60 bg-surface-elevated/40">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground text-center mb-10">
              Preguntas frecuentes
            </h2>
            <div className="space-y-3">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-2xl border border-border bg-card p-5 cursor-pointer"
                >
                  <summary className="flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-foreground list-none">
                    <span>{item.question}</span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-14 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-[#0F2A38] to-[#1E6B7B] text-white p-8 sm:p-12 text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl font-display font-bold">
              ¿Listo para tomar el control?
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-lg mx-auto">
              Empieza gratis y descubre lo fácil que es llevar tus finanzas personales y compartidas.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={handleGetStarted} variant="coral" size="lg">
                {userAuth ? "Ir al Dashboard" : "Crear cuenta gratis"}
              </Button>
              {!userAuth && (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/">Volver al inicio</Link>
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
