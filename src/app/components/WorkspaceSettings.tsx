"use client";

import { useState, useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useAuthStore } from "../store/Store";
import { useDataStore } from "../store/dataStore";
import { updateWorkspace, deleteWorkspace } from "../lib/api";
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
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Settings, Trash2, AlertTriangle, Loader2 } from "lucide-react";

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
  const { currentWorkspace, fetchWorkspaces, setCurrentWorkspace } =
    useWorkspaceStore();
  const { user } = useAuthStore();
  const { clearWorkspaceData } = useDataStore();

  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [deleting, setDeleting] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const isOwner = Boolean(
    currentWorkspace &&
      user &&
      String(currentWorkspace.owner_id) === String(user.id)
  );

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
    if (next) {
      syncFields();
      setConfirmName("");
    }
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

  const handleDeleteWorkspace = async () => {
    if (!currentWorkspace || !isOwner) return;
    if (confirmName.trim() !== currentWorkspace.name.trim()) {
      toast.error("Escribe el nombre exacto del workspace para confirmar");
      return;
    }

    setDeleting(true);
    try {
      await deleteWorkspace(API_URL, currentWorkspace.id);
      clearWorkspaceData();
      setCurrentWorkspace(null);
      await fetchWorkspaces();
      setConfirmOpen(false);
      setConfirmName("");
      setOpen(false);
      toast.success("Workspace eliminado permanentemente");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al eliminar workspace"
      );
    } finally {
      setDeleting(false);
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
      <DialogContent className="max-w-md bg-card border-border max-h-[90vh] overflow-y-auto">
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

        {/* Danger Zone — Owner only */}
        {isOwner && currentWorkspace && (
          <div className="mt-5 pt-5 border-t border-border">
            <div className="p-4 rounded-xl border border-warm-coral/35 bg-coral-tint/40 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-warm-coral shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-coral-ink">
                    Zona de peligro
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Eliminar este workspace borrará permanentemente todas sus transacciones, categorías personalizadas, gastos fijos, invitaciones y reportes.
                  </p>
                </div>
              </div>

              <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full text-warm-coral border-warm-coral/40 hover:bg-coral-tint hover:text-coral-ink"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar workspace
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-foreground">
                      <AlertTriangle className="w-5 h-5 text-warm-coral" />
                      ¿Eliminar &quot;{currentWorkspace.name}&quot;?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground">
                      Esta acción es permanente e irreversible. Se eliminarán todos los gastos, presupuestos, gastos fijos y miembros asociados a este workspace.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <div className="space-y-2 py-2">
                    <Label
                      htmlFor="confirm-ws-name"
                      className="text-xs font-medium text-foreground"
                    >
                      Escribe{" "}
                      <span className="font-bold text-coral-ink">
                        {currentWorkspace.name}
                      </span>{" "}
                      para confirmar:
                    </Label>
                    <Input
                      id="confirm-ws-name"
                      placeholder={currentWorkspace.name}
                      value={confirmName}
                      onChange={(e) => setConfirmName(e.target.value)}
                      autoComplete="off"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <AlertDialogCancel
                      disabled={deleting}
                      onClick={() => setConfirmName("")}
                    >
                      Cancelar
                    </AlertDialogCancel>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={
                        deleting ||
                        confirmName.trim() !== currentWorkspace.name.trim()
                      }
                      onClick={handleDeleteWorkspace}
                    >
                      {deleting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Eliminando...
                        </>
                      ) : (
                        "Eliminar permanentemente"
                      )}
                    </Button>
                  </div>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
