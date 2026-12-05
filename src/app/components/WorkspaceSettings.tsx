"use client";

import { useState, useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { updateWorkspace } from "../lib/api";
import { API_URL } from "../lib/constants";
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
import { Settings } from "lucide-react";

interface WorkspaceSettingsProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export default function WorkspaceSettings({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: WorkspaceSettingsProps) {
  const { currentWorkspace, fetchWorkspaces } = useWorkspaceStore();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  // Sync form fields only when dialog opens via callback or controlled open change
  const syncFields = () => {
    if (currentWorkspace) {
      setName(currentWorkspace.name);
      setBudget(currentWorkspace.monthly_budget?.toString() || "");
    }
  };

  useEffect(() => {
    if (!open || !currentWorkspace) return;
    const id = requestAnimationFrame(() => {
      setName(currentWorkspace.name);
      setBudget(currentWorkspace.monthly_budget?.toString() || "");
    });
    return () => cancelAnimationFrame(id);
  }, [open, currentWorkspace]);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
    if (next) syncFields();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace) return;

    try {
      const parsedBudget = budget.trim() !== "" ? parseFloat(budget) : undefined;
      await updateWorkspace(API_URL, currentWorkspace.id, {
        name: name.trim(),
        monthly_budget: parsedBudget,
      });
      await fetchWorkspaces();
      setOpen(false);
      toast.success("Configuración del workspace actualizada");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al actualizar workspace";
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Settings className="w-4 h-4" />
            <span>Ajustes</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-lg font-display font-bold text-foreground">
            Ajustes del Workspace
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Edita el nombre y el presupuesto mensual para alertas y proyecciones.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="ws-name" className="text-xs font-semibold">
              Nombre del workspace
            </Label>
            <Input
              id="ws-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ws-budget" className="text-xs font-semibold">
              Presupuesto mensual (MXN)
            </Label>
            <Input
              id="ws-budget"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ej. 30000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="tabular-nums"
            />
            <p className="text-xs text-muted-foreground">
              Se divide automáticamente en vistas semanal, quincenal y mensual.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar cambios</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
