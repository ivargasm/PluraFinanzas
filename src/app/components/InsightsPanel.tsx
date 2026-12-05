"use client";

import { useState, useCallback, useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useAuthStore } from "../store/Store";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import UpgradeModal from "./UpgradeModal";
import {
  Sparkles,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  BarChart3,
  Check,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Insight {
  id: number;
  type: string;
  title: string;
  message: string;
  priority: string;
  is_read: boolean;
  created_at: string;
}

interface InsightsPanelProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
  onUnreadCountChange?: (count: number) => void;
}

export default function InsightsPanel({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
  onUnreadCountChange,
}: InsightsPanelProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { user } = useAuthStore();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const loadInsights = useCallback(async () => {
    if (!currentWorkspace) return;
    try {
      const params = new URLSearchParams({ workspace_id: String(currentWorkspace.id) });
      const res = await fetch(`${API_URL}/insights/?${params.toString()}`, {
        credentials: "include",
      });

      if (res.status === 401) {
        window.dispatchEvent(new Event("plura:unauthorized"));
        return;
      }

      if (res.status === 403) {
        setInsights([]);
        onUnreadCountChange?.(0);
        return;
      }

      if (res.ok) {
        const data: Insight[] = await res.json();
        setInsights(data);
        onUnreadCountChange?.(data.filter((i) => !i.is_read).length);
      }
    } catch (error) {
      console.error("Error loading insights:", error);
    }
  }, [currentWorkspace, onUnreadCountChange]);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      if (!currentWorkspace || !active) return;
      await loadInsights();
    };
    void fetchInitial();
    return () => {
      active = false;
    };
  }, [currentWorkspace, loadInsights]);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
    if (next && currentWorkspace) {
      void loadInsights();
    }
  };

  const generateInsights = async () => {
    if (!currentWorkspace) return;

    const hasUserPremium = user?.plan === "premium";
    const hasWorkspacePremium = currentWorkspace.plan === "premium";

    if (!hasUserPremium && !hasWorkspacePremium) {
      setShowUpgradeModal(true);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({ workspace_id: String(currentWorkspace.id) });
      const res = await fetch(`${API_URL}/insights/generate?${params.toString()}`, {
        method: "POST",
        credentials: "include",
      });

      if (res.status === 403) {
        setShowUpgradeModal(true);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        toast.success(data.message || "Análisis completado");
        await loadInsights();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.detail || "Error al generar sugerencias");
      }
    } catch {
      toast.error("Error al generar sugerencias");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/insights/${id}/read`, {
        method: "PATCH",
        credentials: "include",
      });
      if (res.ok) {
        await loadInsights();
      }
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const deleteInsight = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/insights/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        toast.success("Sugerencia eliminada");
        await loadInsights();
      } else {
        toast.error("No se pudo eliminar la sugerencia");
      }
    } catch {
      toast.error("Error al eliminar");
    }
  };

  const unreadCount = insights.filter((i) => !i.is_read).length;

  const renderIcon = (type: string, priority: string) => {
    const iconColor =
      priority === "high"
        ? "text-warm-coral"
        : priority === "medium"
        ? "text-amber-ink"
        : "text-primary-teal dark:text-fresh-mint";

    switch (type) {
      case "alert":
        return <AlertTriangle className={cn("w-4 h-4", iconColor)} aria-hidden="true" />;
      case "tip":
        return <Lightbulb className={cn("w-4 h-4", iconColor)} aria-hidden="true" />;
      case "prediction":
        return <TrendingUp className={cn("w-4 h-4", iconColor)} aria-hidden="true" />;
      case "comparison":
        return <BarChart3 className={cn("w-4 h-4", iconColor)} aria-hidden="true" />;
      default:
        return <Sparkles className={cn("w-4 h-4", iconColor)} aria-hidden="true" />;
    }
  };

  const getPriorityAccent = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-l-warm-coral";
      case "medium":
        return "border-l-amber-500";
      case "low":
        return "border-l-fresh-mint";
      default:
        return "border-l-primary-teal";
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        {!hideTrigger && (
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="relative gap-2">
              <Sparkles className="w-4 h-4 text-primary-teal dark:text-fresh-mint" />
              <span>Sugerencias</span>
              {unreadCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-warm-coral text-white dark:text-[#0B0F13] text-[10px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DialogTrigger>
        )}

        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden bg-card border-border">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pr-6">
              <div>
                <div className="flex items-center gap-2">
                  <DialogTitle className="text-lg font-display font-bold text-foreground">
                    Análisis y Sugerencias
                  </DialogTitle>
                  {unreadCount > 0 && (
                    <Badge variant="coral" className="tabular-nums">
                      {unreadCount} sin leer
                    </Badge>
                  )}
                </div>
                <DialogDescription className="text-xs text-muted-foreground mt-1">
                  Detectamos gastos hormiga, proyección de presupuesto y gastos inusuales en {currentWorkspace?.name}.
                </DialogDescription>
              </div>
              <Button
                onClick={generateInsights}
                disabled={loading}
                variant="default"
                size="sm"
                className="shrink-0"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
                {loading ? "Analizando..." : "Analizar gastos"}
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
            {insights.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl border border-dashed border-border bg-surface-elevated/40">
                <div className="w-11 h-11 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  Aún no hay sugerencias generadas
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Haz clic en &quot;Analizar gastos&quot; para revisar tu ritmo de gasto, suscripciones y oportunidades de ahorro.
                </p>
              </div>
            ) : (
              insights.map((insight) => (
                <div
                  key={insight.id}
                  className={cn(
                    "p-4 rounded-xl border border-border border-l-4 bg-card transition-all",
                    getPriorityAccent(insight.priority),
                    insight.is_read && "opacity-60"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center shrink-0 mt-0.5">
                        {renderIcon(insight.type, insight.priority)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-foreground leading-snug">
                          {insight.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                          {insight.message}
                        </p>
                        <p className="text-[11px] text-muted-foreground/80 mt-2">
                          {new Date(insight.created_at).toLocaleDateString("es-MX", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!insight.is_read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead(insight.id)}
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                          title="Marcar como leído"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Leído</span>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deleteInsight(insight.id)}
                        className="h-7 w-7 text-muted-foreground hover:text-warm-coral"
                        aria-label="Eliminar sugerencia"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Análisis y Sugerencias de Gasto"
      />
    </>
  );
}
