"use client";

import { useEffect, useRef, useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore } from "../store/dataStore";
import { Check, ChevronDown, Layers, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkspaceSelectorProps {
  onCreateClick?: () => void;
  compact?: boolean;
}

export default function WorkspaceSelector({
  onCreateClick,
  compact = false,
}: WorkspaceSelectorProps) {
  const { workspaces, currentWorkspace, setCurrentWorkspace, fetchWorkspaces } =
    useWorkspaceStore();
  const { fetchCategories, fetchTransactions, clearWorkspaceData, dateFilter } =
    useDataStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void fetchWorkspaces();
  }, [fetchWorkspaces]);

  const currentWorkspaceId = currentWorkspace?.id;

  useEffect(() => {
    if (currentWorkspaceId) {
      void fetchCategories(currentWorkspaceId);
      void fetchTransactions(
        currentWorkspaceId,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
    }
  }, [
    currentWorkspaceId,
    fetchCategories,
    fetchTransactions,
    dateFilter.start,
    dateFilter.end,
  ]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSelect = (workspaceId: number) => {
    if (currentWorkspace?.id !== workspaceId) {
      clearWorkspaceData();
    }
    const workspace = workspaces.find((w) => w.id === workspaceId);
    setCurrentWorkspace(workspace || null);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "w-full flex items-center justify-between gap-2.5 rounded-xl border border-sidebar-border bg-surface-elevated/70 hover:bg-surface-hover transition-colors text-left cursor-pointer",
          compact ? "px-2.5 py-2" : "px-3 py-2.5"
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground leading-none mb-1">
              Workspace activo
            </p>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-semibold text-foreground truncate">
                {currentWorkspace?.name || "Cargando..."}
              </span>
              {currentWorkspace?.plan === "premium" && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-mint-tint text-mint-ink shrink-0">
                  <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                  Pro
                </span>
              )}
            </div>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-muted-foreground shrink-0 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl border border-border bg-popover shadow-lg py-1.5 overflow-hidden"
        >
          <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Tus workspaces
          </div>
          <div className="max-h-56 overflow-y-auto">
            {workspaces.map((ws) => {
              const selected = ws.id === currentWorkspace?.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelect(ws.id)}
                  className={cn(
                    "w-full px-3 py-2 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer",
                    selected
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                      : "text-popover-foreground hover:bg-surface-hover"
                  )}
                >
                  <span className="truncate flex items-center gap-2">
                    <span className="truncate">{ws.name}</span>
                    {ws.plan === "premium" && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-mint-tint text-mint-ink">
                        Pro
                      </span>
                    )}
                  </span>
                  {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {onCreateClick && (
            <div className="mt-1 pt-1 border-t border-border px-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onCreateClick();
                }}
                className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-xs font-semibold text-primary-teal dark:text-fresh-mint hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Crear nuevo workspace
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
