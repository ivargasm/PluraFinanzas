"use client";

import { useDataStore, formatLocalDate } from "@/app/store/dataStore";
import { useWorkspaceStore } from "@/app/store/workspaceStore";
import { Calendar, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DateFilterProps {
  compact?: boolean;
  className?: string;
}

export default function DateFilter({ compact = false, className }: DateFilterProps) {
  const { dateFilter, setDateFilter, fetchTransactions } = useDataStore();
  const { currentWorkspace } = useWorkspaceStore();

  const now = new Date();
  const currentStart = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const currentEnd = formatLocalDate(now);
  const lastStart = formatLocalDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const lastEnd = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 0));

  const activePreset =
    !dateFilter.start && !dateFilter.end
      ? "all"
      : dateFilter.start === currentStart && dateFilter.end === currentEnd
      ? "current"
      : dateFilter.start === lastStart && dateFilter.end === lastEnd
      ? "last"
      : "custom";

  const handlePreset = (preset: "current" | "last" | "all") => {
    let start = "";
    let end = "";

    switch (preset) {
      case "current":
        start = currentStart;
        end = currentEnd;
        break;
      case "last":
        start = lastStart;
        end = lastEnd;
        break;
      case "all":
        start = "";
        end = "";
        break;
    }

    setDateFilter(start, end);
    if (currentWorkspace) {
      void fetchTransactions(
        currentWorkspace.id,
        start || undefined,
        end || undefined
      );
    }
  };

  const handleCustomDate = () => {
    if (currentWorkspace) {
      void fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
    }
  };

  const presets: { key: "current" | "last" | "all"; label: string }[] = [
    { key: "current", label: "Mes actual" },
    { key: "last", label: "Mes anterior" },
    { key: "all", label: "Todo" },
  ];

  return (
    <div
      className={cn(
        "flex flex-col xl:flex-row xl:items-center justify-between gap-3",
        !compact && "p-3.5 rounded-2xl border border-border bg-card shadow-xs",
        className
      )}
    >
      {/* Segmented preset pills */}
      <div className="inline-flex items-center p-1 rounded-xl bg-surface-elevated border border-border/60 w-fit">
        {presets.map((p) => {
          const isActive = activePreset === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => handlePreset(p.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                isActive
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Custom Date Range */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Rango:</span>
        </div>
        <input
          type="date"
          aria-label="Fecha inicial"
          value={dateFilter.start}
          onChange={(e) => setDateFilter(e.target.value, dateFilter.end)}
          className="h-8 px-2.5 rounded-lg border border-input bg-background text-xs text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
        <span className="text-xs text-muted-foreground">a</span>
        <input
          type="date"
          aria-label="Fecha final"
          value={dateFilter.end}
          onChange={(e) => setDateFilter(dateFilter.start, e.target.value)}
          className="h-8 px-2.5 rounded-lg border border-input bg-background text-xs text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
        <Button type="button" size="sm" variant="outline" onClick={handleCustomDate} className="h-8 px-3 text-xs">
          <Check className="w-3.5 h-3.5" />
          Aplicar
        </Button>
      </div>
    </div>
  );
}
