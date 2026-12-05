"use client";

import { useState } from "react";
import Link from "next/link";
import { useDataStore, parseTransactionLocalDate } from "../store/dataStore";
import { useWorkspaceStore } from "../store/workspaceStore";
import { deleteTransaction } from "../lib/api";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import ConfirmDialog from "./ConfirmDialog";
import { ArrowRight, ReceiptText, Repeat, Trash2, Tag } from "lucide-react";

const formatMXN = (val: number) =>
  val.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function TransactionList() {
  const { transactions, fetchTransactions, dateFilter } = useDataStore();
  const { currentWorkspace } = useWorkspaceStore();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleDelete = async () => {
    if (!deleteId || !currentWorkspace) return;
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
      console.error("Error deleting transaction:", error);
      toast.error(
        error instanceof Error ? error.message : "No se pudo eliminar la transacción"
      );
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-xs flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-display font-semibold text-foreground">
            Últimas Transacciones
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Movimientos más recientes del período
          </p>
        </div>
        <Link
          href="/dashboard/transactions"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-teal dark:text-fresh-mint hover:underline shrink-0"
        >
          Ver todas
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="py-10 px-4 rounded-xl border border-dashed border-border bg-surface-elevated/40 text-center">
          <ReceiptText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-medium text-foreground">
            No hay transacciones registradas
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Agrega tu primer gasto con el botón &quot;Nuevo gasto&quot;.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {transactions.slice(0, 8).map((tx) => {
            const txDate = parseTransactionLocalDate(tx.date);
            return (
              <div
                key={tx.id}
                className="group py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-surface-elevated text-primary-teal dark:text-fresh-mint flex items-center justify-center shrink-0">
                    <Tag className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {tx.description || tx.category_name || "Gasto sin descripción"}
                      </p>
                      {tx.recurring_transaction_id && (
                        <Badge variant="default" className="text-[10px] py-0 px-1.5 shrink-0">
                          <Repeat className="w-2.5 h-2.5" />
                          Fijo
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {tx.category_name || "Sin categoría"} • {tx.username} •{" "}
                      {txDate.toLocaleDateString("es-MX", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-sm font-display font-bold text-foreground tabular-nums">
                    ${formatMXN(Number(tx.amount))}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleteId(tx.id)}
                    className="h-7 w-7 text-muted-foreground opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-warm-coral transition-opacity"
                    aria-label="Eliminar transacción"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={handleDelete}
        title="¿Eliminar transacción?"
        description="Esta acción no se puede deshacer."
      />
    </div>
  );
}
