"use client";

import Link from "next/link";
import { PublicNavbar } from "./components/PublicNavbar";
import { PublicFooter } from "./components/PublicFooter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  Send,
  Camera,
  Wallet,
  TrendingUp,
  Repeat,
  User,
  Users,
  Plane,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-border/60">
          {/* Subtle decorative radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 right-0 w-[560px] h-[560px] rounded-full bg-fresh-mint/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-32 -left-32 w-[420px] h-[420px] rounded-full bg-primary-teal/10 blur-3xl"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Column: Copy + CTAs */}
              <div className="lg:col-span-6 space-y-6">
                <Badge variant="mint" className="py-1 px-3 text-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  Nuevo: Escaneo de tickets por Telegram con OCR
                </Badge>

                <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight leading-[1.08] text-foreground">
                  Tus finanzas personales y compartidas,{" "}
                  <span className="text-primary-teal dark:text-fresh-mint">
                    bajo control en segundos.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                  Separa tus gastos en workspaces para tu vida personal, pareja, familia o viajes. Registra movimientos desde la web o enviando un mensaje o foto de ticket a nuestro Bot de Telegram.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Button asChild variant="coral" size="lg" className="px-7">
                    <Link href="/auth/register">
                      Empieza gratis ahora
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="px-6">
                    <Link href="/#como-funciona">Ver cómo funciona</Link>
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-fresh-mint" />
                    Gratis para empezar
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-fresh-mint" />
                    Sin tarjeta de crédito
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-fresh-mint" />
                    Hasta 2 workspaces gratis
                  </span>
                </div>
              </div>

              {/* Right Column: Realistic Floating Dashboard + Telegram OCR Composition */}
              <div className="lg:col-span-6 relative">
                {/* Main Dashboard Preview Card */}
                <div className="rounded-2xl border border-border bg-card shadow-xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Workspace: Familia
                        </span>
                        <Badge variant="mint" className="text-[10px] py-0">
                          Mensual
                        </Badge>
                      </div>
                      <p className="text-2xl sm:text-3xl font-display font-bold text-foreground tabular-nums mt-1">
                        $21,260.00{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          / $30,000 MXN
                        </span>
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-mint-tint text-mint-ink flex items-center justify-center font-display font-bold text-sm tabular-nums shrink-0">
                      71%
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="w-full h-2.5 rounded-full bg-surface-elevated overflow-hidden">
                      <div className="h-full w-[71%] rounded-full bg-gradient-to-r from-primary-teal to-fresh-mint" />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                      <span>Restante: $8,740.00</span>
                      <span>16 movimientos</span>
                    </div>
                  </div>

                  {/* Mini Category Breakdown + Donut SVG */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2 border-t border-border">
                    <div className="sm:col-span-5 flex items-center justify-center">
                      <svg
                        width="116"
                        height="116"
                        viewBox="0 0 120 120"
                        className="-rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke="var(--surface-elevated)"
                          strokeWidth="16"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke="#2B7A8B"
                          strokeWidth="16"
                          strokeDasharray="124 276"
                          strokeDashoffset="0"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke="#5ECBB2"
                          strokeWidth="16"
                          strokeDasharray="78 276"
                          strokeDashoffset="-124"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke="#FF6B6B"
                          strokeWidth="16"
                          strokeDasharray="48 276"
                          strokeDashoffset="-202"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke="#F5B971"
                          strokeWidth="16"
                          strokeDasharray="26 276"
                          strokeDashoffset="-250"
                        />
                      </svg>
                    </div>
                    <div className="sm:col-span-7 space-y-2 text-xs">
                      {[
                        { label: "Vivienda", val: "$9,500", pct: "45%", color: "#2B7A8B" },
                        { label: "Alimentos", val: "$6,120", pct: "29%", color: "#5ECBB2" },
                        { label: "Transporte", val: "$3,680", pct: "17%", color: "#FF6B6B" },
                        { label: "Suscripciones", val: "$1,960", pct: "9%", color: "#F5B971" },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-foreground font-medium">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            {row.label}
                          </span>
                          <span className="tabular-nums text-muted-foreground font-semibold">
                            {row.val} · {row.pct}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating Telegram OCR Chat Bubble */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-7 sm:-right-4 sm:max-w-[320px] rounded-2xl border border-border bg-card shadow-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <span className="w-6 h-6 rounded-lg bg-primary-teal text-white flex items-center justify-center">
                      <Send className="w-3.5 h-3.5" />
                    </span>
                    <span>@plurafinanzas_bot</span>
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-mint-ink font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-fresh-mint" />
                      OCR activo
                    </span>
                  </div>
                  <div className="flex justify-end">
                    <div className="px-3 py-1.5 rounded-xl rounded-br-xs bg-primary-teal text-white text-xs inline-flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" />
                      ticket_supermercado.jpg
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl rounded-bl-xs bg-mint-tint text-mint-ink text-xs leading-snug font-medium">
                    4 gastos registrados automáticamente en{" "}
                    <span className="font-bold">Familia</span> ($842.50 MXN).
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* USE-CASE STRIP */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
                Un espacio para cada parte de tu vida
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Cada workspace tiene su propio presupuesto, categorías, miembros y reportes independientes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: User,
                  title: "Personal",
                  desc: "Lleva tu presupuesto diario, gastos hormiga, metas de ahorro y suscripciones sin mezclar cuentas.",
                  tag: "Control diario",
                },
                {
                  icon: Users,
                  title: "Familia y Pareja",
                  desc: "Registren renta, súper y servicios juntos en tiempo real con visibilidad clara de quién registró cada gasto.",
                  tag: "Colaborativo",
                },
                {
                  icon: Plane,
                  title: "Viajes y Amigos",
                  desc: "Crea un espacio temporal para escapadas o proyectos y exporta todo a CSV al terminar.",
                  tag: "Eventos y grupos",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="p-6 rounded-2xl border border-border bg-card shadow-xs hover:border-primary/40 transition-colors space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="outline" className="text-[11px]">
                        {card.tag}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-display font-bold text-foreground">
                        {card.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CORE FEATURES BENTO GRID */}
        <section
          id="caracteristicas"
          className="py-16 lg:py-20 border-y border-border/60 bg-surface-elevated/40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12 space-y-2">
              <Badge variant="default">Características clave</Badge>
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-foreground">
                Menos tiempo capturando, más claridad para decidir.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bento 1: Telegram + OCR */}
              <div className="lg:col-span-7 p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center">
                    <Send className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground">
                    Registra gastos desde Telegram o foto de ticket
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                    Escribe rápido <code className="px-1.5 py-0.5 rounded bg-surface-elevated text-foreground font-mono text-xs">150 tacos, 45 café</code> o manda la foto de tu ticket. Categorizamos automáticamente cada concepto en tu workspace activo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Texto natural
                    </p>
                    <p className="text-xs font-mono text-foreground bg-card px-2.5 py-2 rounded-lg border border-border">
                      &quot;240 gasolina, 65 estacionamiento&quot;
                    </p>
                    <p className="text-xs text-mint-ink font-medium">
                      2 gastos en Transporte guardados
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Escaneo OCR de tickets
                    </p>
                    <p className="text-xs text-foreground bg-card px-2.5 py-2 rounded-lg border border-border">
                      Extrae total, artículos y excluye descuentos automáticamente.
                    </p>
                    <p className="text-xs text-mint-ink font-medium">
                      Listo en menos de 3 segundos
                    </p>
                  </div>
                </div>
              </div>

              {/* Bento 2: Smart Budgets */}
              <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground">
                    Presupuestos Semanal, Quincenal y Mensual
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Define tu límite mensual y cambia de vista al instante para saber exactamente cuánto puedes gastar esta semana o quincena.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">Quincenal (1ra)</span>
                    <span className="text-mint-ink tabular-nums">66% usado</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                    <div className="h-full w-[66%] rounded-full bg-fresh-mint" />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                    <span>$9,940 gastado</span>
                    <span>$5,060 disponible</span>
                  </div>
                </div>
              </div>

              {/* Bento 3: Automated Insights */}
              <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-coral-tint text-coral-ink flex items-center justify-center">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground">
                    Sugerencias de ahorro automáticas
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Detectamos gastos hormiga, gastos inusuales fuera de tu promedio y alertas tempranas si tu ritmo superará el presupuesto.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl border border-border border-l-4 border-l-warm-coral bg-surface-elevated/50 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-warm-coral shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-foreground">Proyección de presupuesto</p>
                      <p className="text-muted-foreground">A tu ritmo actual superarás el límite en 4 días.</p>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-border border-l-4 border-l-amber-500 bg-surface-elevated/50 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-foreground">Gastos hormiga detectados</p>
                      <p className="text-muted-foreground">9 compras menores a $120 suman $670 este mes.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bento 4: Recurring + Reports */}
              <div className="lg:col-span-7 p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground">
                    Gastos fijos en un clic y reportes históricos
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                    Configura renta, internet, gimnasio o streaming una sola vez y registra los pendientes del mes con un clic. Compara tendencias de 6 meses y exporta a CSV.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-border bg-surface-elevated/50 space-y-2">
                    {[
                      { name: "Renta", amount: "$9,500", done: true },
                      { name: "Internet", amount: "$650", done: true },
                      { name: "Gimnasio", amount: "$599", done: false },
                    ].map((r) => (
                      <div key={r.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <Repeat className="w-3.5 h-3.5 text-muted-foreground" />
                          {r.name}
                        </span>
                        <span className="flex items-center gap-2 tabular-nums">
                          <span className="font-semibold text-foreground">{r.amount}</span>
                          <Badge
                            variant={r.done ? "mint" : "warning"}
                            className="text-[10px] py-0 px-1.5"
                          >
                            {r.done ? "Listo" : "Pendiente"}
                          </Badge>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl border border-border bg-surface-elevated/50 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">Tendencia 6 meses</span>
                      <span className="inline-flex items-center gap-1 text-mint-ink font-semibold">
                        <TrendingUp className="w-3.5 h-3.5" />
                        -8.4%
                      </span>
                    </div>
                    <div className="flex items-end gap-2 h-16 pt-2">
                      {[58, 72, 66, 80, 62, 54].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t-md bg-primary-teal/80 dark:bg-fresh-mint/75"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="como-funciona" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <Badge variant="mint">En 3 pasos</Badge>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
                Empieza en menos de 2 minutos
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Crea tu workspace y presupuesto",
                  desc: "Define un espacio personal o invita a tu pareja o familia y establece tu meta mensual.",
                },
                {
                  step: "02",
                  title: "Registra desde la web o Telegram",
                  desc: "Anota gastos en segundos desde el dashboard, con mensajes de texto o fotos de tickets.",
                },
                {
                  step: "03",
                  title: "Recibe alertas y reportes claros",
                  desc: "Visualiza gráficas por categoría, tendencias mensuales y sugerencias accionables de ahorro.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary/12 text-primary-teal dark:text-fresh-mint font-display font-bold text-sm tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="text-base font-display font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING PREVIEW */}
        <section className="py-16 lg:py-20 border-t border-border/60 bg-surface-elevated/40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
                Planes transparentes sin letras pequeñas
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Comienza gratis hoy y mejora cuando necesites automatización con Telegram y reportes avanzados.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Free Plan */}
              <div className="p-7 rounded-2xl border border-border bg-card shadow-xs flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-display font-bold text-foreground">
                      Plan Gratuito
                    </h3>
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
                  <ul className="space-y-2.5 text-sm text-foreground pt-2">
                    {[
                      "Hasta 2 Workspaces",
                      "Hasta 2 miembros por workspace",
                      "Transacciones ilimitadas",
                      "Categorías predeterminadas y personalizadas",
                      "Presupuesto mensual y gastos fijos",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-fresh-mint shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link href="/auth/register">Comenzar gratis</Link>
                </Button>
              </div>

              {/* Premium Plan */}
              <div className="relative p-7 rounded-2xl border-2 border-warm-coral bg-card shadow-lg flex flex-col justify-between space-y-6">
                <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-warm-coral text-white dark:text-[#0B0F13] text-xs font-bold">
                  Más popular
                </span>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-display font-bold text-foreground">
                      Plan Premium
                    </h3>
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
                  <ul className="space-y-2.5 text-sm text-foreground pt-2">
                    {[
                      "Workspaces y miembros ilimitados",
                      "Bot de Telegram (texto y escaneo OCR de tickets)",
                      "Análisis y sugerencias automáticas de ahorro",
                      "Reportes avanzados y tendencias de 6 meses",
                      "Exportación a CSV y soporte prioritario",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-fresh-mint shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button asChild variant="coral" size="lg" className="w-full">
                  <Link href="/pricing">
                    Ver detalles de Premium
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Hybrid Model Callout */}
            <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-mint-tint text-mint-ink flex items-start sm:items-center gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
              <p className="text-xs sm:text-sm font-medium">
                <strong className="font-bold">Modelo Híbrido Inteligente:</strong> Si el dueño de un workspace tiene Premium, todos los miembros invitados disfrutan las funciones Premium dentro de ese espacio sin costo adicional.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL CTA BANNER */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F2A38] via-[#154556] to-[#1E6B7B] text-white px-6 py-14 sm:px-12 text-center shadow-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#5ECBB2]/20 blur-3xl"
              />
              <div className="relative z-10 max-w-2xl mx-auto space-y-5">
                <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                  ¿Listo para darle claridad a tu dinero?
                </h2>
                <p className="text-sm sm:text-base text-white/80">
                  Crea tu cuenta gratuita hoy mismo y organiza tus finanzas personales y compartidas en un solo lugar.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <Button asChild variant="coral" size="lg" className="px-8">
                    <Link href="/auth/register">
                      Crear cuenta gratis
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Link href="/auth/login">Ya tengo cuenta</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
