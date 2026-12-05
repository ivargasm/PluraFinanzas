"use client";

import { useState, useMemo } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore, parseTransactionLocalDate } from "../store/dataStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewPeriod = "weekly" | "biweekly" | "monthly";

interface BudgetOverviewProps {
  onConfigureBudget?: () => void;
}

const formatMXN = (val: number) =>
  val.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function BudgetOverview({ onConfigureBudget }: BudgetOverviewProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { currentMonthTransactions } = useDataStore();
  const [viewPeriod, setViewPeriod] = useState<ViewPeriod>("monthly");

  const monthlyBudget = Number(currentWorkspace?.monthly_budget || 0);

  const { budget, spent, label } = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );
    const currentDay = now.getDate();

    if (viewPeriod === "weekly") {
      const weekBudget = monthlyBudget / 4;
      const dayOfWeek = now.getDay();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - dayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const weekSpent = currentMonthTransactions
        .filter((t) => {
          const txDate = parseTransactionLocalDate(t.date);
          return txDate >= startOfWeek && txDate <= endOfWeek;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return { budget: weekBudget, spent: weekSpent, label: "Semanal" };
    }

    if (viewPeriod === "biweekly") {
      const biweeklyBudget = monthlyBudget / 2;
      const isFirstHalf = currentDay <= 15;
      const startDate = isFirstHalf
        ? startOfMonth
        : new Date(now.getFullYear(), now.getMonth(), 16, 0, 0, 0, 0);
      const endDate = isFirstHalf
        ? new Date(now.getFullYear(), now.getMonth(), 15, 23, 59, 59, 999)
        : endOfMonth;

      const biweeklySpent = currentMonthTransactions
        .filter((t) => {
          const txDate = parseTransactionLocalDate(t.date);
          return txDate >= startDate && txDate <= endDate;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return {
        budget: biweeklyBudget,
        spent: biweeklySpent,
        label: isFirstHalf ? "Quincenal (1ra)" : "Quincenal (2da)",
      };
    }

    const monthlySpent = currentMonthTransactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0
    );

    return { budget: monthlyBudget, spent: monthlySpent, label: "Mensual" };
  }, [viewPeriod, currentMonthTransactions, monthlyBudget]);

  if (!monthlyBudget || monthlyBudget <= 0) {
    return (
      <div className="p-5 rounded-2xl border border-dashed border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Define un presupuesto mensual
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Activa barras de progreso semanales, quincenales y alertas automáticas.
            </p>
          </div>
        </div>
        {onConfigureBudget && (
          <Button variant="outline" size="sm" onClick={onConfigureBudget} className="shrink-0">
            <Settings className="w-3.5 h-3.5" />
            Configurar
          </Button>
        )}
      </div>
    );
  }

  const percentage = budget > 0 ? (spent / budget) * 100 : 0;
  const remaining = budget - spent;

  const statusTone =
    percentage >= 100 ? "coral" : percentage >= 80 ? "warning" : "mint";

  const barColor =
    percentage >= 100
      ? "bg-warm-coral"
      : percentage >= 80
      ? "bg-amber-500"
      : "bg-fresh-mint";

  const tabs: { key: ViewPeriod; label: string }[] = [
    { key: "weekly", label: "Semanal" },
    { key: "biweekly", label: "Quincenal" },
    { key: "monthly", label: "Mensual" },
  ];

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-base font-display font-semibold text-foreground">
            Presupuesto {label}
          </h3>
          <Badge variant={statusTone} className="tabular-nums">
            {percentage.toFixed(0)}% usado
          </Badge>
        </div>

        {/* Segmented tabs */}
        <div className="inline-flex items-center p-1 rounded-xl bg-surface-elevated border border-border/60 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setViewPeriod(tab.key)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                viewPeriod === tab.key
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="w-full h-3 rounded-full bg-surface-elevated overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-300", barColor)}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>0%</span>
          <span>
            {remaining >= 0
              ? `Te quedan $${formatMXN(remaining)} MXN`
              : `Excedido por $${formatMXN(Math.abs(remaining))} MXN`}
          </span>
          <span>100%</span>
        </div>
      </div>

      {/* 3-Column Breakdown */}
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border">
        <div>
          <p className="text-[11px] font-medium text-muted-foreground">Gastado</p>
          <p className="text-sm sm:text-base font-display font-bold text-foreground tabular-nums mt-0.5">
            ${formatMXN(spent)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-muted-foreground">Restante</p>
          <p
            className={cn(
              "text-sm sm:text-base font-display font-bold tabular-nums mt-0.5",
              remaining < 0
                ? "text-warm-coral"
                : percentage >= 80
                ? "text-amber-ink"
                : "text-mint-ink"
            )}
          >
            ${formatMXN(remaining)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-muted-foreground">Presupuesto</p>
          <p className="text-sm sm:text-base font-display font-bold text-foreground tabular-nums mt-0.5">
            ${formatMXN(budget)}
          </p>
        </div>
      </div>
    </div>
  );
}
