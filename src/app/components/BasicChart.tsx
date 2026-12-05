"use client";

import { useMemo } from "react";
import { useDataStore } from "../store/dataStore";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";

const BRAND_CHART_COLORS = [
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

export default function BasicChart() {
  const { transactions, categories } = useDataStore();

  const { data, total } = useMemo(() => {
    const totalsByName = new Map<string, number>();

    for (const tx of transactions) {
      const cat = categories.find(
        (c) => String(c.id) === String(tx.category_id)
      );
      const name = tx.category_name || cat?.name || "Sin categoría";
      totalsByName.set(name, (totalsByName.get(name) || 0) + Number(tx.amount));
    }

    const sorted = Array.from(totalsByName.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    const sum = sorted.reduce((acc, item) => acc + item.value, 0);
    return { data: sorted, total: sum };
  }, [transactions, categories]);

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-display font-semibold text-foreground">
            Gastos por Categoría
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Distribución del período seleccionado
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="py-12 px-4 rounded-xl border border-dashed border-border bg-surface-elevated/40 text-center">
          <PieChartIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-medium text-foreground">Sin gastos en este período</p>
          <p className="text-xs text-muted-foreground mt-1">
            Registra un gasto o cambia el filtro de fechas para ver la distribución.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Donut Chart with Centered Total */}
          <div className="md:col-span-6 relative h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={92}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={BRAND_CHART_COLORS[index % BRAND_CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`$${formatMXN(Number(value))}`, "Gastado"]}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "var(--popover-foreground)",
                  }}
                  itemStyle={{ color: "var(--popover-foreground)" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[11px] font-medium text-muted-foreground">
                Total gastado
              </span>
              <span className="text-lg font-display font-bold text-foreground tabular-nums mt-0.5">
                ${formatMXN(total)}
              </span>
            </div>
          </div>

          {/* Right Legend with Amounts & Percentages */}
          <div className="md:col-span-6 space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {data.map((item, idx) => {
              const pct = total > 0 ? (item.value / total) * 100 : 0;
              const color = BRAND_CHART_COLORS[idx % BRAND_CHART_COLORS.length];
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 py-1.5 px-2 rounded-lg hover:bg-surface-elevated/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span className="text-xs sm:text-sm font-semibold text-foreground">
                      ${formatMXN(item.value)}
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground w-10 text-right">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
