"use client";

import { useState, useCallback, useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore } from "../store/dataStore";
import {
  getRecurringTransactions,
  createRecurringTransaction,
  toggleRecurringTransaction,
  deleteRecurringTransaction,
  generateRecurringForMonth,
  generateSingleRecurring,
  getRecurringStatus,
} from "../lib/api";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Repeat,
  Plus,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  CalendarClock,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RecurringTransaction {
  id: number;
  name: string;
  amount: number;
  description: string | null;
  day_of_month: number;
  category_id: number | string | null;
  category_name: string | null;
  is_active: boolean;
}

interface RecurringManagerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
  onPendingCountChange?: (count: number) => void;
}

export default function RecurringManager({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
  onPendingCountChange,
}: RecurringManagerProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { categories, fetchTransactions, dateFilter } = useDataStore();
  const [recurrings, setRecurrings] = useState<RecurringTransaction[]>([]);
  const [internalOpen, setInternalOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [addedThisMonth, setAddedThisMonth] = useState<number[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [dayOfMonth, setDayOfMonth] = useState("1");
  const [categoryId, setCategoryId] = useState("");

  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDayOfMonth, setEditDayOfMonth] = useState("1");
  const [editCategoryId, setEditCategoryId] = useState("");

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const loadRecurrings = useCallback(async () => {
    if (!currentWorkspace) return;
    try {
      const [data, status] = await Promise.all([
        getRecurringTransactions(API_URL, currentWorkspace.id),
        getRecurringStatus(API_URL, currentWorkspace.id),
      ]);
      setRecurrings(data);
      const added: number[] = status.added_this_month || [];
      setAddedThisMonth(added);
      const pending = data.filter(
        (r: RecurringTransaction) => r.is_active && !added.includes(r.id)
      ).length;
      onPendingCountChange?.(pending);
    } catch (error) {
      console.error("Error loading recurring transactions:", error);
    }
  }, [currentWorkspace, onPendingCountChange]);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      if (!currentWorkspace || !active) return;
      await loadRecurrings();
    };
    void fetchInitial();
    return () => {
      active = false;
    };
  }, [currentWorkspace, loadRecurrings]);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
    if (next && currentWorkspace) {
      void loadRecurrings();
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace) return;

    try {
      await createRecurringTransaction(API_URL, {
        name: name.trim(),
        amount: parseFloat(amount),
        description: description.trim(),
        day_of_month: parseInt(dayOfMonth, 10),
        workspace_id: currentWorkspace.id,
        category_id: categoryId
          ? categoryId.startsWith("default_")
            ? categoryId
            : parseInt(categoryId, 10)
          : null,
      });
      setName("");
      setAmount("");
      setDescription("");
      setDayOfMonth("1");
      setCategoryId("");
      setShowCreateForm(false);
      await loadRecurrings();
      toast.success("Gasto fijo creado");
    } catch (error) {
      console.error("Error creating recurring:", error);
      toast.error("Error al crear gasto fijo");
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await toggleRecurringTransaction(API_URL, id);
      await loadRecurrings();
    } catch (error) {
      console.error("Error toggling recurring:", error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteRecurringTransaction(API_URL, id);
      await loadRecurrings();
      toast.success("Gasto fijo eliminado");
    } catch (error) {
      console.error("Error deleting recurring:", error);
      toast.error("Error al eliminar");
    }
  };

  const totalMonthly = recurrings
    .filter((r) => r.is_active)
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const pendingCount = recurrings.filter(
    (r) => r.is_active && !addedThisMonth.includes(r.id)
  ).length;

  const handleGenerateMonth = async () => {
    if (!currentWorkspace) return;
    try {
      const result = await generateRecurringForMonth(API_URL, currentWorkspace.id);
      toast.success(result.message);
      await loadRecurrings();
      await fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
    } catch (error) {
      console.error("Error generating recurring:", error);
      toast.error("Error al generar transacciones");
    }
  };

  const handleGenerateSingle = async (id: number) => {
    if (!currentWorkspace) return;
    try {
      const result = await generateSingleRecurring(API_URL, id);
      toast.success(result.message);
      await loadRecurrings();
      await fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Error al generar transacción"
      );
    }
  };

  const handleGenerateSelected = async () => {
    if (!currentWorkspace) return;
    if (selectedIds.length === 0) {
      toast.error("Selecciona al menos un gasto");
      return;
    }
    let success = 0;
    for (const id of selectedIds) {
      try {
        await generateSingleRecurring(API_URL, id);
        success++;
      } catch (error) {
        console.error("Error generating:", error);
      }
    }
    toast.success(`${success} transacciones agregadas`);
    setSelectedIds([]);
    await loadRecurrings();
    await fetchTransactions(
      currentWorkspace.id,
      dateFilter.start || undefined,
      dateFilter.end || undefined
    );
  };

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const startEdit = (recurring: RecurringTransaction) => {
    setEditingId(recurring.id);
    setEditName(recurring.name);
    setEditAmount(recurring.amount.toString());
    setEditDescription(recurring.description || "");
    setEditDayOfMonth(recurring.day_of_month.toString());
    setEditCategoryId(recurring.category_id?.toString() || "");
  };

  const handleUpdate = async (id: number) => {
    if (!currentWorkspace) return;
    try {
      const res = await fetch(`${API_URL}/recurring/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: editName.trim(),
          amount: parseFloat(editAmount),
          description: editDescription.trim(),
          day_of_month: parseInt(editDayOfMonth, 10),
          workspace_id: currentWorkspace.id,
          category_id: editCategoryId
            ? editCategoryId.startsWith("default_")
              ? editCategoryId
              : parseInt(editCategoryId, 10)
            : null,
        }),
      });
      if (res.ok) {
        await loadRecurrings();
        setEditingId(null);
        toast.success("Gasto fijo actualizado");
      } else {
        toast.error("Error al actualizar gasto fijo");
      }
    } catch (error) {
      console.error("Error updating recurring:", error);
      toast.error("Error al actualizar");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Repeat className="w-4 h-4" />
            <span>Gastos Fijos</span>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-w-3xl max-h-[88vh] flex flex-col p-0 overflow-hidden bg-card border-border">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="text-lg font-display font-bold text-foreground">
                Gastos Fijos Mensuales
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-1">
                Administra suscripciones y pagos recurrentes de {currentWorkspace?.name}.
              </DialogDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant={showCreateForm ? "outline" : "default"}
              onClick={() => setShowCreateForm((v) => !v)}
              className="shrink-0"
            >
              {showCreateForm ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Ocultar formulario
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Agregar gasto fijo
                </>
              )}
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {showCreateForm && (
            <form
              onSubmit={handleCreate}
              className="p-4 rounded-xl border border-border bg-surface-elevated/60 space-y-3.5"
            >
              <h4 className="text-sm font-semibold text-foreground">Nuevo gasto fijo</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Nombre</Label>
                  <Input
                    placeholder="Ej. Renta, Netflix, Gimnasio"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Monto (MXN)</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="tabular-nums"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Día de cobro (1-31)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    value={dayOfMonth}
                    onChange={(e) => setDayOfMonth(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Categoría</Label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground"
                  >
                    <option value="">Sin categoría</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Descripción (opcional)</Label>
                <Input
                  placeholder="Nota breve..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm">
                  Guardar gasto fijo
                </Button>
              </div>
            </form>
          )}

          {/* Monthly summary & batch generation bar */}
          <div className="p-4 rounded-xl border border-border bg-surface-elevated/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total comprometido mensual
              </p>
              <p className="text-xl font-display font-bold text-foreground tabular-nums mt-0.5">
                ${totalMonthly.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {recurrings.filter((r) => r.is_active).length} activos •{" "}
                <span className="text-mint-ink font-medium">{addedThisMonth.length} registrados</span> •{" "}
                <span className="text-amber-ink font-medium">{pendingCount} pendientes</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedIds.length > 0 && (
                <Button onClick={handleGenerateSelected} variant="outline" size="sm">
                  Registrar seleccionados ({selectedIds.length})
                </Button>
              )}
              <Button
                onClick={handleGenerateMonth}
                variant="default"
                size="sm"
                disabled={pendingCount === 0}
              >
                <CalendarClock className="w-4 h-4" />
                Generar pendientes del mes
              </Button>
            </div>
          </div>

          {/* Configured list */}
          <div className="space-y-2.5">
            {recurrings.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-xl border border-dashed border-border">
                <Repeat className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">
                  Sin gastos fijos configurados
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Registra renta, internet o suscripciones para generarlos en un clic cada mes.
                </p>
              </div>
            ) : (
              recurrings.map((recurring) => {
                const isAdded = addedThisMonth.includes(recurring.id);
                const isEditing = editingId === recurring.id;

                return (
                  <div
                    key={recurring.id}
                    className={cn(
                      "p-3.5 rounded-xl border border-border bg-card transition-all",
                      !recurring.is_active && "opacity-55 bg-surface-elevated/40"
                    )}
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <Label className="text-xs">Nombre</Label>
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="h-8 mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Monto</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="h-8 mt-1 tabular-nums"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Día del mes</Label>
                            <Input
                              type="number"
                              min="1"
                              max="31"
                              value={editDayOfMonth}
                              onChange={(e) => setEditDayOfMonth(e.target.value)}
                              className="h-8 mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Categoría</Label>
                            <select
                              value={editCategoryId}
                              onChange={(e) => setEditCategoryId(e.target.value)}
                              className="w-full h-8 px-2 mt-1 border border-input rounded-lg bg-background text-xs text-foreground"
                            >
                              <option value="">Sin categoría</option>
                              {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs">Descripción</Label>
                          <Input
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="h-8 mt-1"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                            Cancelar
                          </Button>
                          <Button size="sm" onClick={() => handleUpdate(recurring.id)}>
                            Guardar cambios
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(recurring.id)}
                            onChange={() => toggleSelection(recurring.id)}
                            disabled={!recurring.is_active || isAdded}
                            className="mt-1 rounded border-input accent-primary cursor-pointer"
                            aria-label={`Seleccionar ${recurring.name}`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {recurring.name}
                              </p>
                              {isAdded ? (
                                <Badge variant="mint" className="text-[11px] py-0">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Agregado
                                </Badge>
                              ) : recurring.is_active ? (
                                <Badge variant="warning" className="text-[11px] py-0">
                                  <Clock className="w-3 h-3" />
                                  Pendiente
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-[11px] py-0">
                                  Pausado
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                              <span className="font-semibold text-foreground">
                                ${Number(recurring.amount).toLocaleString("es-MX", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </span>{" "}
                              • Día {recurring.day_of_month} •{" "}
                              {recurring.category_name || "Sin categoría"}
                            </p>
                            {recurring.description && (
                              <p className="text-xs text-muted-foreground/80 mt-0.5">
                                {recurring.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                          {recurring.is_active && !isAdded && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleGenerateSingle(recurring.id)}
                              className="h-8 text-xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Registrar
                            </Button>
                          )}
                          {/* Active toggle switch */}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={recurring.is_active}
                            onClick={() => handleToggle(recurring.id)}
                            title={recurring.is_active ? "Pausar" : "Activar"}
                            className={cn(
                              "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer mx-1",
                              recurring.is_active ? "bg-primary" : "bg-border"
                            )}
                          >
                            <span
                              className={cn(
                                "inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-[#0B0F13] transition-transform",
                                recurring.is_active ? "translate-x-4.5" : "translate-x-0.5"
                              )}
                            />
                          </button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => startEdit(recurring)}
                            aria-label="Editar gasto fijo"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDelete(recurring.id)}
                            aria-label="Eliminar gasto fijo"
                            className="h-8 w-8 text-muted-foreground hover:text-warm-coral"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
