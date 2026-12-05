"use client";

import { useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore, formatLocalDate } from "../store/dataStore";
import { createTransaction } from "../lib/api";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionFormProps {
  onSuccess?: () => void;
  embedded?: boolean;
  className?: string;
}

export default function TransactionForm({
  onSuccess,
  embedded = false,
  className,
}: TransactionFormProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { categories, fetchTransactions, dateFilter } = useDataStore();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => formatLocalDate(new Date()));
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace || submitting) return;

    const parsedAmount = parseFloat(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Ingresa un monto mayor a 0");
      return;
    }

    setSubmitting(true);
    try {
      await createTransaction(API_URL, {
        amount: parsedAmount,
        description: description.trim() || null,
        workspace_id: currentWorkspace.id,
        category_id: categoryId
          ? categoryId.startsWith("default_")
            ? categoryId
            : parseInt(categoryId, 10)
          : null,
        date: `${date}T12:00:00`,
      });
      setAmount("");
      setDescription("");
      setCategoryId("");
      setDate(formatLocalDate(new Date()));
      await fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
      toast.success("Gasto registrado correctamente");
      onSuccess?.();
    } catch (error) {
      console.error("Error creating transaction:", error);
      toast.error(error instanceof Error ? error.message : "Error al registrar gasto");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "space-y-4",
        !embedded && "p-5 rounded-2xl border border-border bg-card shadow-xs",
        className
      )}
    >
      {!embedded && (
        <div>
          <h3 className="text-base font-semibold text-foreground">Registro rápido</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Agrega un gasto a {currentWorkspace?.name || "tu workspace"}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="tx-amount" className="text-xs font-semibold text-muted-foreground">
            Monto (MXN)
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              $
            </span>
            <Input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-7 tabular-nums font-semibold"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-date" className="text-xs font-semibold text-muted-foreground">
            Fecha
          </Label>
          <Input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={formatLocalDate(new Date())}
            className="tabular-nums"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tx-desc" className="text-xs font-semibold text-muted-foreground">
          Descripción
        </Label>
        <Input
          id="tx-desc"
          placeholder="Ej. Supermercado, café, gasolina..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tx-category" className="text-xs font-semibold text-muted-foreground">
          Categoría
        </Label>
        <select
          id="tx-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
        >
          <option value="">Sin categoría</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" variant="coral" className="w-full" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Guardando...
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            Registrar gasto
          </>
        )}
      </Button>
    </form>
  );
}
