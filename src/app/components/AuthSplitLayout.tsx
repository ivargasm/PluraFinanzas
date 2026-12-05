"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import { CheckCircle2, Send, ShieldCheck, ArrowLeft } from "lucide-react";

interface AuthSplitLayoutProps {
  children: React.ReactNode;
  badgeText?: string;
  headline?: string;
}

export function AuthSplitLayout({
  children,
  badgeText = "Finanzas personales y colaborativas",
  headline = "Toma el control de tus finanzas en equipo o de forma personal.",
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-foreground">
      {/* Left Brand Panel (45% -> 5 cols) */}
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#0F2A38] via-[#154556] to-[#1E6B7B] text-white p-10 xl:p-12 flex-col justify-between">
        {/* Subtle decorative glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#5ECBB2]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#FF6B6B]/10 blur-3xl"
        />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/">
            <BrandLogo size="md" inverted />
          </Link>
        </div>

        {/* Center Narrative + Glass Preview Card */}
        <div className="relative z-10 space-y-8 my-auto py-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#7DD3C0] border border-white/15">
              {badgeText}
            </span>
            <h2 className="text-3xl xl:text-4xl font-display font-bold leading-tight tracking-tight text-white">
              {headline}
            </h2>
          </div>

          {/* Translucent Glass Snapshot Card */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/65 font-semibold">
                  Workspace: Personal
                </p>
                <p className="text-xl font-display font-bold tabular-nums mt-0.5">
                  $21,260.00{" "}
                  <span className="text-xs font-normal text-white/70">
                    / $30,000 MXN
                  </span>
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#5ECBB2]/20 text-[#7DD3C0] tabular-nums">
                71% usado
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full w-[71%] rounded-full bg-[#5ECBB2]" />
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-[#7DD3C0]" />
                Bot de Telegram + OCR activo
              </span>
              <span className="inline-flex items-center gap-1 text-[#7DD3C0] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5ECBB2]" />
                En línea
              </span>
            </div>
          </div>

          {/* Value bullets */}
          <ul className="space-y-2.5 text-sm text-white/85">
            {[
              "Espacios separados para Personal, Pareja, Familia o Viajes",
              "Escanea tickets con foto o escribe gastos rápido en Telegram",
              "Alertas inteligentes de gastos hormiga y presupuestos",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5ECBB2] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Trust Line */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-white/65">
          <ShieldCheck className="w-4 h-4 text-[#7DD3C0]" />
          <span>Sesión segura con cookies HttpOnly y cifrado de extremo a extremo.</span>
        </div>
      </aside>

      {/* Right Form Panel (55% -> 7 cols) */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        {/* Top utility bar */}
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center"
            >
              <BrandLogo size="sm" />
            </Link>
            <Link
              href="/"
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al inicio
            </Link>
          </div>
          <ThemeToggle />
        </div>

        {/* Centered Form Slot */}
        <div className="flex-1 flex items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default AuthSplitLayout;
