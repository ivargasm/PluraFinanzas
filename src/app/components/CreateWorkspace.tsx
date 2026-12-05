"use client";

import { useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useWorkspaceLimit } from "../hooks/usePremiumCheck";
import { createWorkspace } from "../lib/api";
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
import { Plus, AlertCircle } from "lucide-react";

interface CreateWorkspaceProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export default function CreateWorkspace({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: CreateWorkspaceProps) {
  const { fetchWorkspaces, setCurrentWorkspace } = useWorkspaceStore();
  const { canCreateWorkspace, limit } = useWorkspaceLimit();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (next && !canCreateWorkspace) {
      if (!isControlled) setInternalOpen(false);
      onOpenChange?.(false);
      setShowUpgradeModal(true);
      return;
    }
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (!canCreateWorkspace) {
      setOpen(false);
      setShowUpgradeModal(true);
      return;
    }

    try {
      const created = await createWorkspace(
        API_URL,
        trimmed,
        budget ? parseFloat(budget) : undefined
      );
      setName("");
      setBudget("");
      setOpen(false);
      await fetchWorkspaces();
      if (created?.id) {
        setCurrentWorkspace(created);
      }
      toast.success("Workspace creado exitosamente");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al crear workspace"
      );
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        {!hideTrigger && (
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              Crear Workspace
            </Button>
          </DialogTrigger>
        )}
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-display font-bold text-foreground">
              Crear nuevo Workspace
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Separa tus finanzas por contexto: Personal, Pareja, Familia o Viajes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-ws-name" className="text-xs font-semibold">
                Nombre del workspace
              </Label>
              <Input
                id="new-ws-name"
                placeholder="Ej. Familia, Viaje a Oaxaca, Personal"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-ws-budget" className="text-xs font-semibold">
                Presupuesto mensual (opcional)
              </Label>
              <Input
                id="new-ws-budget"
                type="number"
                min="0"
                step="0.01"
                placeholder="Ej. 15000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="tabular-nums"
              />
            </div>
            {!canCreateWorkspace && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-coral-tint text-coral-ink text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Límite alcanzado: Plan Gratuito permite hasta {limit} workspaces.
                </span>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Crear workspace</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Workspaces Ilimitados"
      />
    </>
  );
}
