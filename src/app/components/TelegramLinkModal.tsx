"use client";

import React, { useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { usePremiumFeatureGuard } from "../hooks/usePremiumCheck";
import { API_URL } from "../lib/constants";
import UpgradeModal from "./UpgradeModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Send, ExternalLink, Sparkles, CheckCircle2 } from "lucide-react";

interface TelegramLinkModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export default function TelegramLinkModal({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: TelegramLinkModalProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { isPremium, checkPremium, showUpgradeModal, setShowUpgradeModal } =
    usePremiumFeatureGuard();
  const [internalOpen, setInternalOpen] = useState(false);
  const [telegramCode, setTelegramCode] = useState("");
  const [loading, setLoading] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleLinkTelegram = async () => {
    if (!checkPremium()) return;

    const rawInput = telegramCode.trim();
    if (!rawInput) {
      toast.error("Pega el enlace o código enviado por el bot de Telegram");
      return;
    }

    if (!currentWorkspace) {
      toast.error("Selecciona un workspace");
      return;
    }

    setLoading(true);
    try {
      let token = rawInput;
      try {
        const url = new URL(rawInput);
        token = url.searchParams.get("token") || rawInput;
      } catch {
        // Usuario pegó directamente el token
      }

      const params = new URLSearchParams({
        token,
        workspace_id: String(currentWorkspace.id),
      });

      const res = await fetch(`${API_URL}/telegram/link?${params.toString()}`, {
        method: "POST",
        credentials: "include",
      });

      if (res.status === 403) {
        setShowUpgradeModal(true);
        return;
      }

      if (res.ok) {
        toast.success("Telegram vinculado exitosamente");
        setTelegramCode("");
        setOpen(false);
      } else {
        const error = await res.json().catch(() => ({}));
        toast.error(error.detail || "Error al vincular Telegram");
      }
    } catch {
      toast.error("Error al vincular Telegram");
    } finally {
      setLoading(false);
    }
  };

  const openTelegramBot = () => {
    window.open("https://t.me/plurafinanzas_bot", "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        {!hideTrigger && (
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Send className="w-4 h-4 text-primary-teal dark:text-fresh-mint" />
              <span>Bot de Telegram</span>
            </Button>
          </DialogTrigger>
        )}
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <DialogTitle className="text-lg font-display font-bold text-foreground">
                  Vincular Bot de Telegram
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Registra gastos por chat o escanea tickets con foto en {currentWorkspace?.name}.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Cómo conectar en 3 pasos
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-foreground">
                <li>Abre el bot oficial de PluraFinanzas en Telegram.</li>
                <li>
                  Envía el comando{" "}
                  <code className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-xs">
                    /start
                  </code>
                </li>
                <li>Abre el enlace que te responde el bot o pégalo aquí abajo.</li>
              </ol>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={openTelegramBot}
            >
              <ExternalLink className="w-4 h-4" />
              Abrir @plurafinanzas_bot en Telegram
            </Button>

            <div className="space-y-1.5">
              <Label htmlFor="tg-token" className="text-xs font-semibold">
                Enlace o código de vinculación
              </Label>
              <Input
                id="tg-token"
                type="text"
                value={telegramCode}
                onChange={(e) => setTelegramCode(e.target.value)}
                placeholder="Pega aquí el enlace o código del bot"
              />
            </div>

            <Button
              onClick={handleLinkTelegram}
              disabled={loading}
              className="w-full"
            >
              <CheckCircle2 className="w-4 h-4" />
              {loading ? "Vinculando..." : "Vincular cuenta"}
            </Button>

            {!isPremium && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-tint text-amber-ink text-xs font-medium">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  El bot de Telegram con OCR está incluido en el Plan Premium.
                </span>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Bot de Telegram"
      />
    </>
  );
}
