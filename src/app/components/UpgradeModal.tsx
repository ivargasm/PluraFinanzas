"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Check, Sparkles, Lock, ArrowRight } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

export default function UpgradeModal({
  isOpen,
  onClose,
  featureName,
}: UpgradeModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-card border-border">
        {/* Brand Accent Header */}
        <div className="bg-gradient-to-r from-[#0F2A38] to-[#1E6B7B] px-6 py-5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#7DD3C0]" />
            </div>
            <DialogHeader className="text-left space-y-0.5">
              <DialogTitle className="text-lg font-display font-bold text-white">
                Función Premium
              </DialogTitle>
              <DialogDescription className="text-xs text-white/75">
                Desbloquea {featureName} y automatiza tus finanzas
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          <p className="text-sm text-muted-foreground leading-relaxed">
            <strong className="font-semibold text-foreground">{featureName}</strong>{" "}
            está disponible en el <strong className="font-semibold text-foreground">Plan Premium</strong>.
          </p>

          <div className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-teal dark:text-fresh-mint" />
              Todo incluido en Premium
            </p>
            <ul className="space-y-2 text-sm text-foreground">
              {[
                "Workspaces y miembros ilimitados",
                "Bot de Telegram con escaneo OCR de tickets",
                "Análisis y sugerencias automáticas de ahorro",
                "Reportes avanzados y tendencias de 6 meses",
                "Exportación a CSV",
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-fresh-mint shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <div>
              <span className="text-2xl font-display font-bold text-foreground tabular-nums">
                $100 MXN
              </span>
              <span className="text-xs text-muted-foreground"> /mes</span>
            </div>
            <span className="text-xs text-muted-foreground">
              Cancela cuando quieras
            </span>
          </div>

          <div className="flex gap-2.5 pt-1">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Más tarde
            </Button>
            <Button asChild variant="coral" className="flex-1" onClick={onClose}>
              <Link href="/pricing">
                Ver Plan Premium
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
