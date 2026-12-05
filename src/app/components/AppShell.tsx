"use client";

import React, { createContext, useContext, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "../store/Store";
import { useWorkspaceStore } from "../store/workspaceStore";
import { BrandLogo } from "./BrandLogo";
import WorkspaceSelector from "./WorkspaceSelector";
import ThemeToggle from "./ThemeToggle";
import TransactionForm from "./TransactionForm";
import InsightsPanel from "./InsightsPanel";
import RecurringManager from "./RecurringManager";
import CategoryManager from "./CategoryManager";
import MemberManager from "./MemberManager";
import WorkspaceSettings from "./WorkspaceSettings";
import CreateWorkspace from "./CreateWorkspace";
import TelegramLinkModal from "./TelegramLinkModal";
import SessionExpiryDialog from "./SessionExpiryDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  LayoutDashboard,
  ReceiptText,
  BarChart3,
  Repeat,
  Tag,
  Users,
  Sparkles,
  Send,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppShellContextValue {
  openQuickAdd: () => void;
  openInsights: () => void;
  openRecurring: () => void;
  openCategories: () => void;
  openMembers: () => void;
  openSettings: () => void;
  openTelegram: () => void;
  openCreateWorkspace: () => void;
  unreadInsightsCount: number;
  pendingRecurringCount: number;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell() {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error("useAppShell must be used inside AppShell");
  }
  return ctx;
}

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [telegramOpen, setTelegramOpen] = useState(false);
  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);

  const [unreadInsightsCount, setUnreadInsightsCount] = useState(0);
  const [pendingRecurringCount, setPendingRecurringCount] = useState(0);

  const initials = (user?.username || user?.email || "PF")
    .slice(0, 2)
    .toUpperCase();

  const isPremium =
    user?.plan === "premium" || currentWorkspace?.plan === "premium";

  const primaryRoutes = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/transactions", label: "Transacciones", icon: ReceiptText },
    { href: "/dashboard/reports", label: "Reportes", icon: BarChart3 },
  ];

  const workspacePanels = [
    {
      label: "Gastos Fijos",
      icon: Repeat,
      badge: pendingRecurringCount > 0 ? pendingRecurringCount : null,
      badgeTone: "amber" as const,
      onClick: () => {
        setMobileOpen(false);
        setRecurringOpen(true);
      },
    },
    {
      label: "Categorías",
      icon: Tag,
      badge: null,
      badgeTone: "neutral" as const,
      onClick: () => {
        setMobileOpen(false);
        setCategoriesOpen(true);
      },
    },
    {
      label: "Miembros",
      icon: Users,
      badge: null,
      badgeTone: "neutral" as const,
      onClick: () => {
        setMobileOpen(false);
        setMembersOpen(true);
      },
    },
  ];

  const toolItems = [
    {
      label: "Sugerencias",
      icon: Sparkles,
      badge: unreadInsightsCount > 0 ? unreadInsightsCount : null,
      onClick: () => {
        setMobileOpen(false);
        setInsightsOpen(true);
      },
    },
    {
      label: "Bot de Telegram",
      icon: Send,
      badge: null,
      dot: isPremium,
      onClick: () => {
        setMobileOpen(false);
        setTelegramOpen(true);
      },
    },
    {
      label: "Ajustes del Workspace",
      icon: Settings,
      badge: null,
      onClick: () => {
        setMobileOpen(false);
        setSettingsOpen(true);
      },
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-5 overflow-y-auto px-3.5 py-4">
        {/* Logo + Mobile Close */}
        <div className="flex items-center justify-between px-1">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-hover"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <WorkspaceSelector
          onCreateClick={() => {
            setMobileOpen(false);
            setCreateWorkspaceOpen(true);
          }}
        />

        {/* Quick Add CTA inside Sidebar */}
        <Button
          type="button"
          variant="coral"
          className="w-full justify-center"
          onClick={() => {
            setMobileOpen(false);
            setQuickAddOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          Nuevo gasto
        </Button>

        {/* Primary Navigation */}
        <nav aria-label="Navegación principal" className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Principal
          </p>
          {primaryRoutes.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-hover"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          {workspacePanels.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-tint text-amber-ink tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Tools & Integrations */}
        <div className="space-y-1 pt-2 border-t border-sidebar-border">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Herramientas
          </p>
          {toolItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-warm-coral text-white dark:text-[#0B0F13] tabular-nums">
                    {item.badge}
                  </span>
                )}
                {item.dot && (
                  <span
                    className="w-2 h-2 rounded-full bg-fresh-mint shrink-0"
                    title="Disponible en Premium"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-sidebar-border bg-sidebar">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-elevated/60 border border-sidebar-border">
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-85 transition-opacity"
          >
            <div className="w-8 h-8 rounded-full bg-primary/15 text-primary-teal dark:text-fresh-mint flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">
                {user?.username || "Mi cuenta"}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {user?.plan === "premium" ? "Plan Premium" : "Plan Gratuito"}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-0.5 shrink-0">
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => void logout()}
              className="rounded-lg text-muted-foreground hover:text-warm-coral"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const contextValue: AppShellContextValue = {
    openQuickAdd: () => setQuickAddOpen(true),
    openInsights: () => setInsightsOpen(true),
    openRecurring: () => setRecurringOpen(true),
    openCategories: () => setCategoriesOpen(true),
    openMembers: () => setMembersOpen(true),
    openSettings: () => setSettingsOpen(true),
    openTelegram: () => setTelegramOpen(true),
    openCreateWorkspace: () => setCreateWorkspaceOpen(true),
    unreadInsightsCount,
    pendingRecurringCount,
  };

  return (
    <AppShellContext.Provider value={contextValue}>
      <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
        {/* Desktop Fixed Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:inset-y-0 lg:left-0 bg-sidebar border-r border-sidebar-border z-30">
          {sidebarContent}
        </aside>

        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-sidebar/95 backdrop-blur-md border-b border-sidebar-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-foreground hover:bg-surface-hover shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <BrandLogo size="sm" />
          </div>
          <Button
            type="button"
            variant="coral"
            size="sm"
            onClick={() => setQuickAddOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Gasto</span>
          </Button>
        </header>

        {/* Mobile Collapsible Drawer */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative w-[276px] max-w-[85vw] h-full bg-sidebar border-r border-sidebar-border z-10 shadow-2xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 lg:pl-[264px] min-w-0">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>

        {/* Global Quick-Add Expense Modal */}
        <Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
          <DialogContent className="max-w-md bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-lg font-display font-bold text-foreground">
                Registrar nuevo gasto
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Se agregará al workspace {currentWorkspace?.name || "activo"}.
              </DialogDescription>
            </DialogHeader>
            <TransactionForm embedded onSuccess={() => setQuickAddOpen(false)} />
          </DialogContent>
        </Dialog>

        {/* Controlled Workspace Panels mounted once for seamless access */}
        <InsightsPanel
          open={insightsOpen}
          onOpenChange={setInsightsOpen}
          hideTrigger
          onUnreadCountChange={setUnreadInsightsCount}
        />
        <RecurringManager
          open={recurringOpen}
          onOpenChange={setRecurringOpen}
          hideTrigger
          onPendingCountChange={setPendingRecurringCount}
        />
        <CategoryManager
          open={categoriesOpen}
          onOpenChange={setCategoriesOpen}
          hideTrigger
        />
        <MemberManager
          open={membersOpen}
          onOpenChange={setMembersOpen}
          hideTrigger
        />
        <WorkspaceSettings
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          hideTrigger
        />
        <CreateWorkspace
          open={createWorkspaceOpen}
          onOpenChange={setCreateWorkspaceOpen}
          hideTrigger
        />
        <TelegramLinkModal
          open={telegramOpen}
          onOpenChange={setTelegramOpen}
          hideTrigger
        />
        <SessionExpiryDialog />
      </div>
    </AppShellContext.Provider>
  );
}

export default AppShell;
