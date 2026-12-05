"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/app/components/ProtectedRoutes";
import { AppShell } from "@/app/components/AppShell";
import { useWorkspaceStore } from "@/app/store/workspaceStore";
import { useDataStore } from "@/app/store/dataStore";
import { getReportSummary, getMonthlyTrend } from "@/app/lib/api";
import { API_URL } from "@/app/lib/constants";
import UpgradeModal from "@/app/components/UpgradeModal";
import DateFilter from "@/app/components/DateFilter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Sparkles,
  Lock,
  TrendingUp,
  TrendingDown,
  ReceiptText,
  Calendar,
  Award,
  ArrowUpRight,
} from "lucide-react";

const BRAND_COLORS = [
  "#2B7A8B",
  "#5ECBB2",
  "#FF6B6B",
  "#F5B971",
  "#3895A8",
  "#64748B",
  "#7DD3C0",
  "#E08E79",
];

const formatMXN = (val: number) =>
  val.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

interface CategoryData {
  name: string;
  total: number;
  [key: string]: string | number;
}

interface MonthlyData {
  month: string;
  total: number;
}

interface ReportSummary {
  total_spent: number;
  total_transactions: number;
  daily_average: number;
  top_categories: CategoryData[];
  by_category: CategoryData[];
  period: { start: string; end: string };
  previous_period?: {
    total: number;
    change_percentage: number;
    start: string;
    end: string;
  };
}

function ReportsInner() {
  const { currentWorkspace, loading: wsLoading } = useWorkspaceStore();
  const { dateFilter } = useDataStore();
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyData[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isPremiumBlocked, setIsPremiumBlocked] = useState(false);

  const requestKey = currentWorkspace
    ? `${currentWorkspace.id}:${dateFilter.start}:${dateFilter.end}`
    : null;
  const loading = Boolean(requestKey && loadedKey !== requestKey);

  useEffect(() => {
    if (!currentWorkspace || !requestKey) return;

    let cancelled = false;
    const targetWorkspaceId = currentWorkspace.id;

    const fetchReports = async () => {
      try {
        const [summaryData, trendData] = await Promise.all([
          getReportSummary(
            API_URL,
            targetWorkspaceId,
            dateFilter.start || undefined,
            dateFilter.end || undefined
          ),
          getMonthlyTrend(API_URL, targetWorkspaceId, 6),
        ]);

        if (cancelled) return;
        setSummary(summaryData);
        setMonthlyTrend(trendData);
        setIsPremiumBlocked(false);
      } catch (error) {
        if (cancelled) return;
        if ((error as Error & { status?: number })?.status === 403) {
          setIsPremiumBlocked(true);
          setSummary(null);
          setMonthlyTrend([]);
        } else {
          console.error("Error al cargar reportes:", error);
        }
      } finally {
        if (!cancelled) {
          setLoadedKey(requestKey);
        }
      }
    };

    void fetchReports();

    return () => {
      cancelled = true;
    };
  }, [currentWorkspace, dateFilter.start, dateFilter.end, requestKey]);

  const tooltipStyle = {
    backgroundColor: "var(--popover)",
    borderColor: "var(--border)",
    borderRadius: "12px",
    fontSize: "12px",
    color: "var(--popover-foreground)",
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
              Reportes Avanzados
            </h1>
            <Badge variant="mint">
              <Sparkles className="w-3 h-3" />
              Premium
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tendencias históricas, comparativa de períodos y análisis por categoría en{" "}
            <span className="font-medium text-foreground">
              {currentWorkspace?.name || "tu workspace"}
            </span>
            .
          </p>
        </div>
      </div>

      {!currentWorkspace && !wsLoading && (
        <div className="rounded-2xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Selecciona o crea un workspace para consultar reportes.
          </p>
        </div>
      )}

      {/* Free Plan Locked State */}
      {currentWorkspace && isPremiumBlocked && (
        <div className="relative rounded-2xl border border-border bg-card overflow-hidden">
          {/* Subtle blurred preview bars behind lock overlay */}
          <div
            aria-hidden="true"
            className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 opacity-25 blur-[3px] select-none pointer-events-none"
          >
            <div className="h-56 rounded-xl bg-surface-elevated p-6 flex items-end gap-3">
              {[45, 75, 58, 92, 64, 80].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-lg bg-primary-teal"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="h-56 rounded-xl bg-surface-elevated flex items-center justify-center">
              <div className="w-36 h-36 rounded-full border-[18px] border-fresh-mint border-t-primary-teal border-r-warm-coral" />
            </div>
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-6 bg-background/65 backdrop-blur-xs">
            <div className="max-w-md w-full rounded-2xl border border-border bg-card p-7 text-center shadow-lg space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-coral-tint text-coral-ink flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-display font-bold text-foreground">
                  Desbloquea Reportes Avanzados
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Analiza comparativas mes contra mes, tendencias de 6 meses y top categorías con Plan Premium.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                <Button asChild variant="coral">
                  <Link href="/pricing">
                    Ver Plan Premium
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowUpgradeModal(true)}
                >
                  Conocer beneficios
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {currentWorkspace && !isPremiumBlocked && loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-5 animate-pulse space-y-3"
              >
                <div className="h-3.5 bg-surface-elevated rounded w-1/2" />
                <div className="h-7 bg-surface-elevated rounded w-3/4" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-6 animate-pulse space-y-4"
              >
                <div className="h-5 bg-surface-elevated rounded w-1/3" />
                <div className="h-64 bg-surface-elevated rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Reports View */}
      {currentWorkspace && !isPremiumBlocked && !loading && (
        <>
          <DateFilter />

          {summary && (
            <>
              {/* KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Total gastado
                    </span>
                    {summary.previous_period && (
                      <Badge
                        variant={
                          summary.previous_period.change_percentage > 0
                            ? "coral"
                            : "mint"
                        }
                        className="tabular-nums text-[11px]"
                      >
                        {summary.previous_period.change_percentage > 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {Math.abs(
                          summary.previous_period.change_percentage
                        ).toFixed(1)}
                        %
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground tabular-nums mt-3">
                    ${formatMXN(summary.total_spent)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {summary.period.start} a {summary.period.end}
                  </p>
                </div>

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
                    {summary.total_transactions}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Movimientos registrados
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Promedio diario
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground tabular-nums mt-3">
                    ${formatMXN(summary.daily_average)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Por día en el rango</p>
                </div>

                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Categoría principal
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-mint-tint text-mint-ink flex items-center justify-center">
                      <Award className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl font-display font-bold text-foreground truncate mt-3">
                    {summary.top_categories[0]?.name || "Sin datos"}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums mt-1">
                    ${formatMXN(summary.top_categories[0]?.total || 0)} MXN
                  </p>
                </div>
              </div>

              {/* Period Comparison Banner */}
              {summary.previous_period && summary.previous_period.total > 0 && (
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="text-base font-display font-semibold text-foreground">
                      Comparativa con período anterior
                    </h2>
                    <Badge
                      variant={
                        summary.previous_period.change_percentage > 0
                          ? "coral"
                          : "mint"
                      }
                      className="tabular-nums"
                    >
                      {summary.previous_period.change_percentage > 0 ? "Subió" : "Bajó"}{" "}
                      {Math.abs(
                        summary.previous_period.change_percentage
                      ).toFixed(1)}
                      %
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-surface-elevated/60 border border-border/60">
                      <p className="text-xs font-medium text-muted-foreground">
                        Período actual
                      </p>
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5 tabular-nums">
                        {summary.period.start} — {summary.period.end}
                      </p>
                      <p className="text-xl font-display font-bold text-foreground tabular-nums mt-2">
                        ${formatMXN(summary.total_spent)}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-surface-elevated/60 border border-border/60">
                      <p className="text-xs font-medium text-muted-foreground">
                        Período anterior
                      </p>
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5 tabular-nums">
                        {summary.previous_period.start} —{" "}
                        {summary.previous_period.end}
                      </p>
                      <p className="text-xl font-display font-bold text-foreground tabular-nums mt-2">
                        ${formatMXN(summary.previous_period.total)}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-surface-elevated/60 border border-border/60">
                      <p className="text-xs font-medium text-muted-foreground">
                        Diferencia neta
                      </p>
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                        Variación total en MXN
                      </p>
                      <p
                        className={`text-xl font-display font-bold tabular-nums mt-2 ${
                          summary.total_spent - summary.previous_period.total > 0
                            ? "text-warm-coral"
                            : "text-mint-ink"
                        }`}
                      >
                        {summary.total_spent - summary.previous_period.total > 0
                          ? "+"
                          : "-"}
                        $
                        {formatMXN(
                          Math.abs(
                            summary.total_spent - summary.previous_period.total
                          )
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar Chart */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <h2 className="text-base font-display font-semibold text-foreground mb-1">
                    Gasto por categoría
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4">
                    Comparación directa de montos por rubro
                  </p>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={summary.by_category}
                        margin={{ top: 8, right: 8, left: 0, bottom: 32 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="var(--border)"
                        />
                        <XAxis
                          dataKey="name"
                          angle={-30}
                          textAnchor="end"
                          height={64}
                          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `$${v}`}
                        />
                        <Tooltip
                          formatter={(value: number) => [
                            `$${formatMXN(Number(value))}`,
                            "Total",
                          ]}
                          contentStyle={tooltipStyle}
                          cursor={{ fill: "var(--surface-elevated)", opacity: 0.5 }}
                        />
                        <Bar
                          dataKey="total"
                          fill="#2B7A8B"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={44}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Donut Distribution */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
                  <h2 className="text-base font-display font-semibold text-foreground mb-1">
                    Distribución de gastos
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4">
                    Participación porcentual por categoría
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-6 h-60 relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={summary.by_category}
                            dataKey="total"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={56}
                            outerRadius={86}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {summary.by_category.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={BRAND_COLORS[index % BRAND_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [
                              `$${formatMXN(Number(value))}`,
                              "Total",
                            ]}
                            contentStyle={tooltipStyle}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-[11px] text-muted-foreground">Total</span>
                        <span className="text-sm font-display font-bold text-foreground tabular-nums">
                          ${formatMXN(summary.total_spent)}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-6 space-y-2 max-h-60 overflow-y-auto pr-1">
                      {summary.by_category.map((cat, idx) => {
                        const pct =
                          summary.total_spent > 0
                            ? (cat.total / summary.total_spent) * 100
                            : 0;
                        return (
                          <div
                            key={cat.name}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    BRAND_COLORS[idx % BRAND_COLORS.length],
                                }}
                              />
                              <span className="text-foreground font-medium truncate">
                                {cat.name}
                              </span>
                            </div>
                            <span className="text-muted-foreground font-semibold tabular-nums shrink-0">
                              {pct.toFixed(0)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Monthly Trend AreaChart */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs lg:col-span-2">
                  <h2 className="text-base font-display font-semibold text-foreground mb-1">
                    Tendencia mensual (Últimos 6 meses)
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4">
                    Evolución del gasto total mes a mes
                  </p>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={monthlyTrend}
                        margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="pluraTrendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#5ECBB2" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#5ECBB2" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="var(--border)"
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `$${v}`}
                        />
                        <Tooltip
                          formatter={(value: number) => [
                            `$${formatMXN(Number(value))}`,
                            "Gastado",
                          ]}
                          contentStyle={tooltipStyle}
                        />
                        <Area
                          type="monotone"
                          dataKey="total"
                          stroke="#2B7A8B"
                          strokeWidth={2.5}
                          fill="url(#pluraTrendFill)"
                          activeDot={{ r: 5, fill: "#5ECBB2", stroke: "#0F2A38", strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top 5 Categories Leaderboard */}
                <div className="p-5 rounded-2xl border border-border bg-card shadow-xs lg:col-span-2">
                  <h2 className="text-base font-display font-semibold text-foreground mb-1">
                    Top 5 Categorías
                  </h2>
                  <p className="text-xs text-muted-foreground mb-5">
                    Dónde se concentró la mayor parte de tu gasto
                  </p>
                  <div className="space-y-4">
                    {summary.top_categories.map((cat, index) => {
                      const percentage =
                        summary.total_spent > 0
                          ? (cat.total / summary.total_spent) * 100
                          : 0;
                      const color = BRAND_COLORS[index % BRAND_COLORS.length];
                      return (
                        <div key={cat.name} className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-7 h-7 rounded-lg bg-surface-elevated text-xs font-bold text-muted-foreground flex items-center justify-center tabular-nums shrink-0">
                                #{index + 1}
                              </span>
                              <span className="text-sm font-semibold text-foreground truncate">
                                {cat.name}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2.5 shrink-0 tabular-nums">
                              <span className="text-sm font-display font-bold text-foreground">
                                ${formatMXN(cat.total)}
                              </span>
                              <span className="text-xs text-muted-foreground w-11 text-right">
                                {percentage.toFixed(1)}%
                              </span>
                            </div>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(percentage, 100)}%`,
                                backgroundColor: color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Reportes Avanzados"
      />
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <ReportsInner />
      </AppShell>
    </ProtectedRoute>
  );
}
