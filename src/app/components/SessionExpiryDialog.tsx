"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "../store/Store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Clock, LogOut, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const WARNING_BEFORE_MS = 5 * 60 * 1000; // 5 minutos antes

function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function SessionExpiryDialog() {
  const { userAuth, sessionExpiresAt, refreshUserSession, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(300);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!userAuth || !sessionExpiresAt) {
      const closeTimer = setTimeout(() => setOpen(false), 0);
      return () => clearTimeout(closeTimer);
    }

    const now = Date.now();
    const msUntilWarning = sessionExpiresAt - WARNING_BEFORE_MS - now;

    if (sessionExpiresAt <= now) {
      const expireTimer = setTimeout(() => {
        toast.info("Tu sesión expiró por seguridad");
        void logout();
      }, 0);
      return () => clearTimeout(expireTimer);
    }

    const triggerOpen = () => {
      const secsLeft = Math.max(0, Math.ceil((sessionExpiresAt - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
      setOpen(true);
    };

    const warnTimer = setTimeout(triggerOpen, Math.max(0, msUntilWarning));
    return () => clearTimeout(warnTimer);
  }, [userAuth, sessionExpiresAt, logout]);

  useEffect(() => {
    if (!open || !sessionExpiresAt) return;

    const interval = setInterval(() => {
      const secsLeft = Math.max(0, Math.ceil((sessionExpiresAt - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
      if (secsLeft <= 0) {
        clearInterval(interval);
        setOpen(false);
        toast.info("Tu sesión expiró por seguridad");
        void logout();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [open, sessionExpiresAt, logout]);

  const handleContinue = async () => {
    setRefreshing(true);
    try {
      const ok = await refreshUserSession();
      if (ok) {
        setOpen(false);
        toast.success("Sesión renovada por 60 minutos más");
      } else {
        toast.error("No se pudo renovar la sesión. Inicia sesión nuevamente.");
        await logout();
      }
    } finally {
      setRefreshing(false);
    }
  };

  const progressPct = Math.min(100, Math.max(0, (remainingSeconds / 300) * 100));

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="max-w-md bg-card border-border"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-tint text-amber-ink flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-display font-bold text-foreground">
                Tu sesión está por expirar
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Por seguridad, tu sesión se cerrará automáticamente al terminar el tiempo.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="p-4 rounded-xl bg-surface-elevated/70 border border-border text-center space-y-2.5">
            <p className="text-xs font-medium text-muted-foreground">
              Tiempo restante de sesión
            </p>
            <p className="text-3xl font-display font-bold text-foreground tabular-nums">
              {formatCountdown(remainingSeconds)}
            </p>
            <div className="w-full h-2 rounded-full bg-background overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-1000"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => void logout()}
              disabled={refreshing}
              className="flex-1"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </Button>
            <Button
              type="button"
              variant="coral"
              onClick={handleContinue}
              disabled={refreshing}
              className="flex-1"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Renovando..." : "Seguir conectado"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SessionExpiryDialog;
