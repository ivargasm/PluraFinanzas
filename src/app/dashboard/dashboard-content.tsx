"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/Store";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore } from "../store/dataStore";
import { AppShell, useAppShell } from "../components/AppShell";
import TransactionList from "../components/TransactionList";
import BasicChart from "../components/BasicChart";
import BudgetOverview from "../components/BudgetOverview";
import DateFilter from "../components/DateFilter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Sparkles,
  TrendingDown,
  Wallet,
  ReceiptText,
  Repeat,
  ArrowUpRight,
  Send,
} from "lucide-react";

const formatMXN = (val: number) =>
  val.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function DashboardInner() {
  const { currentWorkspace } = useWorkspaceStore();
  const { transactions, currentMonthTransactions } = useDataStore();
  const {
    openQuickAdd,
    openInsights,
    openRecurring,
    openSettings,
    openTelegram,
    unreadInsightsCount,
    pendingRecurringCount,
  } = useAppShell();

  const { periodTotal, monthTotal, budgetRemaining, budgetPct } = useMemo(() => {
    const pTotal = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const mTotal = currentMonthTransactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0
    );
    const mBudget = Number(currentWorkspace?.monthly_budget || 0);
    const remaining = mBudget > 0 ? mBudget - mTotal : null;
    const pct = mBudget > 0 ? (mTotal / mBudget) * 100 : 0;
    return {
      periodTotal: pTotal,
      monthTotal: mTotal,
      budgetRemaining: remaining,
      budgetPct: pct,
    };
  }, [transactions, currentMonthTransactions, currentWorkspace]);

  const monthlyBudget = Number(currentWorkspace?.monthly_budget || 0);

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
              {currentWorkspace?.name || "Dashboard"}
            </h1>
            {currentWorkspace?.plan === "premium" && (
              <Badge variant="mint">
                <Sparkles className="w-3 h-3" />
                Workspace Premium
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Resumen de gastos, presupuesto y actividad del workspace.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            onClick={openInsights}
            className="relative"
          >
            <Sparkles className="w-4 h-4 text-primary-teal dark:text-fresh-mint" />
            Analizar gastos
            {unreadInsightsCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-warm-coral text-white dark:text-[#0B0F13] tabular-nums">
                {unreadInsightsCount}
              </span>
            )}
          </Button>
          <Button type="button" variant="coral" onClick={openQuickAdd}>
            <Plus className="w-4 h-4" />
            Nuevo gasto
          </Button>
        </div>
      </div>

      {/* Period Filter */}
      <DateFilter />

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Period Total */}
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Gasto del período
            </span>
            <div className="w-8 h-8 rounded-lg bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground tabular-nums mt-3">
            ${formatMXN(periodTotal)}
          </p>
          <p className="text-xs text-muted-foreground mt-1.5 tabular-nums">
            Mes actual: ${formatMXN(monthTotal)} MXN
          </p>
        </div>

        {/* KPI 2: Budget Remaining */}
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Presupuesto restante
            </span>
            <div className="w-8 h-8 rounded-lg bg-mint-tint text-mint-ink flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          {budgetRemaining !== null ? (
            <>
              <p
                className={`text-2xl font-display font-bold tabular-nums mt-3 ${
                  budgetRemaining < 0 ? "text-warm-coral" : "text-foreground"
                }`}
              >
                ${formatMXN(budgetRemaining)}
              </p>
              <div className="mt-2 space-y-1">
                <div className="w-full h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      budgetPct >= 100
                        ? "bg-warm-coral"
                        : budgetPct >= 80
                        ? "bg-amber-500"
                        : "bg-fresh-mint"
                    }`}
                    style={{ width: `${Math.min(budgetPct, 100)}%` }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {budgetPct.toFixed(0)}% de ${formatMXN(monthlyBudget)}
                </p>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm font-medium text-muted-foreground">
                Sin presupuesto
              </p>
              <button
                type="button"
                onClick={openSettings}
                className="text-xs font-semibold text-primary-teal dark:text-fresh-mint hover:underline mt-1 cursor-pointer"
              >
                Configurar ahora →
              </button>
            </div>
          )}
        </div>

        {/* KPI 3: Transactions Count */}
        <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Transacciones
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-elevated text-foreground flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground tabular-nums mt-3">
            {transactions.length}
          </p>
          <p className="text-xs text-muted-foreground mt-1.5">
            {transactions.length === 1
              ? "Movimiento en el período"
              : "Movimientos en el período"}
          </p>
        </div>

        {/* KPI 4: Pending Recurring */}
        <button
          type="button"
          onClick={openRecurring}
          className="p-5 rounded-2xl border border-border bg-card shadow-xs text-left hover:border-primary/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Gastos fijos pendientes
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-tint text-amber-ink flex items-center justify-center">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground tabular-nums mt-3">
            {pendingRecurringCount}
          </p>
          <p className="text-xs font-medium text-primary-teal dark:text-fresh-mint mt-1.5 inline-flex items-center gap-1 group-hover:underline">
            {pendingRecurringCount > 0
              ? "Registrar pendientes"
              : "Todo al día este mes"}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </p>
        </button>
      </div>

      {/* Main Content Grid (7 / 5 split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <BudgetOverview onConfigureBudget={openSettings} />
          <BasicChart />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <TransactionList />

          {/* Telegram Quick Tip Card */}
          <div className="p-5 rounded-2xl border border-border bg-card shadow-xs flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center shrink-0">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  Registra gastos desde Telegram
                </h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Envía texto rápido (&quot;150 tacos, 45 café&quot;) o la foto de tu ticket para extraerlo automáticamente.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openTelegram}
                  className="mt-3 h-8 text-xs"
                >
                  Configurar bot
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardContent() {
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
        <span className="text-muted-foreground text-sm">Cargando dashboard...</span>
      </div>
    );
  }

  if (!userAuth) return null;

  return (
    <AppShell>
      <DashboardInner />
    </AppShell>
  );
}
