"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "../../store/Store";
import { useWorkspaceStore } from "../../store/workspaceStore";
import {
  useDataStore,
  Transaction,
  formatLocalDate,
  parseTransactionLocalDate,
} from "../../store/dataStore";
import { deleteTransaction, exportTransactionsCSV } from "../../lib/api";
import { API_URL } from "../../lib/constants";
import { AppShell, useAppShell } from "../../components/AppShell";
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
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DateFilter from "../../components/DateFilter";
import ConfirmDialog from "../../components/ConfirmDialog";
import UpgradeModal from "../../components/UpgradeModal";
import {
  Plus,
  Download,
  Lock,
  Search,
  Repeat,
  Pencil,
  Trash2,
  ReceiptText,
} from "lucide-react";

const formatMXN = (val: number) =>
  val.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function TransactionsInner() {
  const { user } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();
  const { transactions, categories, fetchTransactions, dateFilter } = useDataStore();
  const { openQuickAdd } = useAppShell();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(
    null
  );
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const hasUserPremium = user?.plan === "premium";
  const hasWorkspacePremium = currentWorkspace?.plan === "premium";
  const canExportCSV = hasUserPremium || hasWorkspacePremium;

  const handleDelete = async () => {
    if (!currentWorkspace || !deleteId) return;
    const id = deleteId;
    try {
      await deleteTransaction(API_URL, id);
      await fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
      toast.success("Transacción eliminada");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al eliminar transacción"
      );
    } finally {
      setDeleteId(null);
    }
  };

  const startEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setEditAmount(transaction.amount.toString());
    setEditDescription(transaction.description || "");
    setEditCategory(transaction.category_id?.toString() || "");
    setEditDate(formatLocalDate(parseTransactionLocalDate(transaction.date)));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace || !editingTransaction) return;

    const parsedAmount = parseFloat(editAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Ingresa un monto mayor a 0");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/transactions/${editingTransaction.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amount: parsedAmount,
          description: editDescription.trim() || null,
          category_id: editCategory
            ? editCategory.startsWith("default_")
              ? editCategory
              : parseInt(editCategory, 10)
            : null,
          date: editDate ? `${editDate}T12:00:00` : undefined,
          workspace_id: currentWorkspace.id,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Error al actualizar transacción");
      }
      await fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
      setEditingTransaction(null);
      toast.success("Transacción actualizada");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al actualizar");
    }
  };

  const handleExport = async () => {
    if (!currentWorkspace) return;
    if (!canExportCSV) {
      setShowUpgradeModal(true);
      return;
    }

    try {
      await exportTransactionsCSV(
        API_URL,
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
      toast.success("Archivo CSV descargado");
    } catch (error) {
      if ((error as Error & { status?: number })?.status === 403) {
        setShowUpgradeModal(true);
      } else {
        toast.error("Error al exportar datos");
      }
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      !searchTerm ||
      t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      !filterCategory ||
      (filterCategory.startsWith("default_")
        ? t.category_id === filterCategory
        : t.category_id === parseInt(filterCategory, 10));

    return matchesSearch && matchesCategory;
  });

  const totalAmount = filteredTransactions.reduce(
    (sum, t) => sum + Number(t.amount),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
            Transacciones
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Historial completo de movimientos en{" "}
            <span className="font-medium text-foreground">
              {currentWorkspace?.name || "tu workspace"}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button type="button" variant="outline" onClick={handleExport}>
            {canExportCSV ? (
              <Download className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4 text-muted-foreground" />
            )}
            Exportar CSV
          </Button>
          <Button type="button" variant="coral" onClick={openQuickAdd}>
            <Plus className="w-4 h-4" />
            Nuevo gasto
          </Button>
        </div>
      </div>

      {/* Period Filter */}
      <DateFilter />

      {/* Search, Category Filter & Data Table Card */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 sm:p-5 border-b border-border flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Buscar por descripción, categoría o miembro..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>

            <select
              aria-label="Filtrar por categoría"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground sm:w-56 focus:outline-none focus:ring-2 focus:ring-ring/40"
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-mint-tint text-mint-ink text-xs font-semibold tabular-nums w-fit">
            <span>Total filtrado:</span>
            <span className="text-sm font-display font-bold">
              ${formatMXN(totalAmount)}
            </span>
            <span className="opacity-75">
              • {filteredTransactions.length}{" "}
              {filteredTransactions.length === 1 ? "mov." : "movs."}
            </span>
          </div>
        </div>

        {/* Table */}
        {filteredTransactions.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-surface-elevated text-muted-foreground flex items-center justify-center mx-auto mb-3">
              <ReceiptText className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              No se encontraron transacciones
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Ajusta tu búsqueda, categoría o período de fechas para ver resultados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-elevated/50 hover:bg-surface-elevated/50">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pl-5">
                    Fecha
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Descripción
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Categoría
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Registrado por
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Monto
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right pr-5">
                    Acciones
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((tx) => {
                  const initials = (tx.username || "U").slice(0, 2).toUpperCase();
                  return (
                    <TableRow
                      key={tx.id}
                      className="hover:bg-surface-elevated/40 transition-colors"
                    >
                      <TableCell className="pl-5 text-xs sm:text-sm text-muted-foreground tabular-nums whitespace-nowrap">
                        {parseTransactionLocalDate(tx.date).toLocaleDateString(
                          "es-MX",
                          { day: "2-digit", month: "short", year: "numeric" }
                        )}
                      </TableCell>
                      <TableCell className="max-w-[260px]">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground truncate">
                            {tx.description || "Sin descripción"}
                          </span>
                          {tx.recurring_transaction_id && (
                            <Badge variant="default" className="text-[10px] py-0 px-1.5 shrink-0">
                              <Repeat className="w-2.5 h-2.5" />
                              Recurrente
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-medium text-foreground">
                          {tx.category_name || "Sin categoría"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-primary/15 text-primary-teal dark:text-fresh-mint flex items-center justify-center text-[10px] font-bold shrink-0">
                            {initials}
                          </span>
                          <span className="text-xs sm:text-sm text-muted-foreground truncate max-w-[120px]">
                            {tx.username}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-display font-bold text-sm text-foreground tabular-nums whitespace-nowrap">
                        ${formatMXN(Number(tx.amount))}
                      </TableCell>
                      <TableCell className="text-right pr-5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => startEdit(tx)}
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            aria-label="Editar transacción"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteId(tx.id)}
                            className="h-8 w-8 text-muted-foreground hover:text-warm-coral"
                            aria-label="Eliminar transacción"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={handleDelete}
        title="¿Eliminar transacción?"
        description="Esta acción no se puede deshacer."
      />

      {/* Edit Transaction Dialog */}
      <Dialog
        open={editingTransaction !== null}
        onOpenChange={(open) => !open && setEditingTransaction(null)}
      >
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-display font-bold text-foreground">
              Editar transacción
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Modifica los detalles del movimiento seleccionado.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-amount" className="text-xs font-semibold">
                  Monto (MXN)
                </Label>
                <Input
                  id="edit-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="tabular-nums font-semibold"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-date" className="text-xs font-semibold">
                  Fecha
                </Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="tabular-nums"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-desc" className="text-xs font-semibold">
                Descripción
              </Label>
              <Input
                id="edit-desc"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat" className="text-xs font-semibold">
                Categoría
              </Label>
              <select
                id="edit-cat"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground"
              >
                <option value="">Sin categoría</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditingTransaction(null)}
              >
                Cancelar
              </Button>
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Exportar a CSV"
      />
    </div>
  );
}

export default function TransactionsPage() {
  const { userAuth, authChecked, userValid } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const ok = await userValid();
      if (active && !ok) {
        router.replace("/auth/login");
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [userValid, router]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <span className="text-muted-foreground text-sm">
          Cargando transacciones...
        </span>
      </div>
    );
  }

  if (!userAuth) return null;

  return (
    <AppShell>
      <TransactionsInner />
    </AppShell>
  );
}
