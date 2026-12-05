"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { useAuthStore } from "../store/Store";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore } from "../store/dataStore";
import ProtectedRoute from "../components/ProtectedRoutes";
import { AppShell, useAppShell } from "../components/AppShell";
import { API_URL } from "../lib/constants";
import { cancelSubscription, changePassword, deleteAccount } from "../lib/api";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Sparkles,
  Check,
  Send,
  LogOut,
  CreditCard,
  Shield,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

function ProfileInner() {
  const { user, userValid, logout, setSessionExpiresAt, setUser } = useAuthStore();
  const { resetWorkspaces } = useWorkspaceStore();
  const { clearWorkspaceData } = useDataStore();
  const { openTelegram } = useAppShell();
  const router = useRouter();
  const [cancelLoading, setCancelLoading] = useState(false);

  // Delete account modal state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteAck, setDeleteAck] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    void userValid();
  }, [userValid]);

  const pwdChecks = {
    length: newPassword.length >= 8 && newPassword.length <= 72,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword),
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !pwdChecks.length ||
      !pwdChecks.upper ||
      !pwdChecks.lower ||
      !pwdChecks.number ||
      !pwdChecks.special
    ) {
      toast.error(
        "La nueva contraseña debe tener entre 8 y 72 caracteres, mayúscula, minúscula, número y símbolo."
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      toast.error("Las contraseñas nuevas no coinciden.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("La nueva contraseña debe ser diferente a la actual.");
      return;
    }

    setChangingPassword(true);
    try {
      const result = await changePassword(API_URL, currentPassword, newPassword);
      if (result.session_expires_at) {
        setSessionExpiresAt(result.session_expires_at);
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast.success(result.message || "Contraseña actualizada correctamente");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al actualizar contraseña"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCancelSubscription = async () => {
    setCancelLoading(true);
    try {
      await cancelSubscription(API_URL);
      toast.success(
        "Suscripción marcada para cancelación al final del período"
      );
      setTimeout(() => void userValid(), 1000);
    } catch (error) {
      toast.error(
        (error as Error).message || "Error al cancelar la suscripción"
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteAck) {
      toast.error("Debes confirmar que entiendes que esta acción es irreversible.");
      return;
    }
    if (!deletePassword) {
      toast.error("Ingresa tu contraseña actual para confirmar.");
      return;
    }

    setDeletingAccount(true);
    try {
      await deleteAccount(API_URL, deletePassword);
      clearWorkspaceData();
      resetWorkspaces();
      setUser(null);
      useAuthStore.setState({ userAuth: false, authChecked: true, sessionExpiresAt: null });
      setDeleteDialogOpen(false);
      toast.success("Tu cuenta y tus datos han sido eliminados permanentemente.");
      router.replace("/");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo eliminar la cuenta"
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const isPremium = user?.plan === "premium";
  const subscriptionEndsAt = user?.subscription_ends_at
    ? format(new Date(user.subscription_ends_at), "d 'de' MMMM 'de' yyyy", {
        locale: es,
      })
    : null;

  const isCancelScheduled = user?.subscription_status === "cancel_at_period_end";

  const initials = (user?.username || user?.email || "PF")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
          Perfil y Suscripción
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Administra los datos de tu cuenta, seguridad, tu plan y tus integraciones.
        </p>
      </div>

      {/* 2-Column Clean Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Account + Security + Telegram */}
        <div className="lg:col-span-6 space-y-6">
          {/* Account Information Card */}
          <div className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary-teal dark:text-fresh-mint flex items-center justify-center text-lg font-display font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-display font-bold text-foreground truncate">
                    {user?.username}
                  </h2>
                  <Badge variant={isPremium ? "mint" : "outline"}>
                    {isPremium ? "Premium" : "Gratuito"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground truncate mt-0.5">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-surface-elevated/60 border border-border/60">
                <p className="text-xs text-muted-foreground">Usuario</p>
                <p className="font-semibold text-foreground mt-0.5 truncate">
                  {user?.username}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-elevated/60 border border-border/60">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  Rol de cuenta
                </p>
                <p className="font-semibold text-foreground capitalize mt-0.5">
                  {user?.role || "Usuario"}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void logout()}
                className="text-muted-foreground hover:text-warm-coral hover:border-warm-coral/40"
              >
                <LogOut className="w-4 h-4" />
                Cerrar sesión
              </Button>
            </div>
          </div>

          {/* Security & Change Password Card */}
          <div className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-foreground">
                  Seguridad y contraseña
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Actualiza tu contraseña periódicamente para proteger tu cuenta.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="current-password" className="text-xs font-semibold">
                  Contraseña actual
                </Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showCurrentPwd ? "text" : "password"}
                    placeholder="Ingresa tu contraseña actual"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="pr-10 bg-background"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd((v) => !v)}
                    aria-label={
                      showCurrentPwd ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showCurrentPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password" className="text-xs font-semibold">
                  Nueva contraseña
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPwd ? "text" : "password"}
                    placeholder="Mínimo 8 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className="pr-10 bg-background"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((v) => !v)}
                    aria-label={
                      showNewPwd ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showNewPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {newPassword.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { ok: pwdChecks.length, label: "8+ caracteres" },
                      { ok: pwdChecks.upper, label: "Mayúscula" },
                      { ok: pwdChecks.lower, label: "Minúscula" },
                      { ok: pwdChecks.number, label: "Número" },
                      { ok: pwdChecks.special, label: "Símbolo" },
                    ].map((req) => (
                      <span
                        key={req.label}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors",
                          req.ok
                            ? "bg-mint-tint text-mint-ink"
                            : "bg-surface-elevated text-muted-foreground"
                        )}
                      >
                        {req.ok && <Check className="w-3 h-3" />}
                        {req.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="confirm-new-password"
                  className="text-xs font-semibold"
                >
                  Confirmar nueva contraseña
                </Label>
                <div className="relative">
                  <Input
                    id="confirm-new-password"
                    type={showConfirmPwd ? "text" : "password"}
                    placeholder="Repite tu nueva contraseña"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className="pr-10 bg-background"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPwd((v) => !v)}
                    aria-label={
                      showConfirmPwd ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showConfirmPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="default"
                disabled={changingPassword}
                className="w-full"
              >
                {changingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  "Actualizar contraseña"
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Subscription + Telegram */}
        <div className="lg:col-span-6 space-y-6">
          {/* Subscription & Plan Card */}
          <div className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary-teal dark:text-fresh-mint flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tu plan actual</p>
                  <h2 className="text-xl font-display font-bold text-foreground">
                    {isPremium ? "Plan Premium" : "Plan Gratuito"}
                  </h2>
                </div>
              </div>

              {isPremium ? (
                <Badge variant={isCancelScheduled ? "warning" : "mint"}>
                  {isCancelScheduled ? "Cancelación programada" : "Activo"}
                </Badge>
              ) : (
                <Badge variant="outline">$0 /mes</Badge>
              )}
            </div>

            {isPremium ? (
              <div className="space-y-4">
                {subscriptionEndsAt && (
                  <div className="p-4 rounded-xl bg-surface-elevated/60 border border-border/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary-teal dark:text-fresh-mint" />
                      <span>
                        {isCancelScheduled
                          ? "Acceso Premium hasta"
                          : "Próxima renovación"}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {subscriptionEndsAt}
                    </span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Funciones activas en tu cuenta
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-foreground">
                    {[
                      "Workspaces ilimitados",
                      "Miembros ilimitados",
                      "Bot de Telegram + OCR",
                      "Sugerencias de ahorro",
                      "Reportes avanzados",
                      "Exportación a CSV",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-fresh-mint shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-border">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        disabled={isCancelScheduled}
                        className="w-full text-warm-coral border-warm-coral/35 hover:bg-coral-tint hover:text-coral-ink"
                      >
                        {isCancelScheduled
                          ? "Cancelación programada al final del período"
                          : "Cancelar suscripción Premium"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-foreground">
                          <AlertTriangle className="w-5 h-5 text-warm-coral" />
                          ¿Cancelar Plan Premium?
                        </AlertDialogTitle>
                      </AlertDialogHeader>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <p>
                          Mantendrás acceso hasta el final de tu período actual. Después perderás acceso a:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
                          <li>Bot de Telegram y escaneo OCR de tickets</li>
                          <li>Análisis y sugerencias automáticas de ahorro</li>
                          <li>Reportes avanzados y exportación CSV</li>
                          <li>Workspaces y miembros ilimitados</li>
                        </ul>
                        <p className="text-xs">
                          Tus datos y transacciones nunca se eliminan. Puedes reactivar Premium cuando quieras.
                        </p>
                      </div>
                      <div className="flex gap-2.5 justify-end mt-4">
                        <AlertDialogCancel>Mantener Premium</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleCancelSubscription}
                          disabled={cancelLoading || isCancelScheduled}
                          className="bg-warm-coral hover:bg-coral-hover text-white dark:text-[#0B0F13]"
                        >
                          {cancelLoading ? "Cancelando..." : "Sí, cancelar"}
                        </AlertDialogAction>
                      </div>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Desbloquea automatización con Telegram + OCR de tickets, reportes históricos de 6 meses, exportación CSV y espacios ilimitados por{" "}
                  <strong className="font-semibold text-foreground">
                    $100 MXN /mes
                  </strong>
                  .
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-foreground">
                  {[
                    "Workspaces ilimitados",
                    "Miembros ilimitados",
                    "Bot de Telegram + OCR",
                    "Sugerencias de ahorro",
                    "Reportes avanzados",
                    "Exportación a CSV",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-primary-teal dark:text-fresh-mint shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant="coral"
                  size="lg"
                  className="w-full mt-2"
                  onClick={() => router.push("/pricing")}
                >
                  Actualizar a Premium
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Telegram Integration Card */}
          <div className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-mint-tint text-mint-ink flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-display font-bold text-foreground">
                    Integración con Telegram
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Registra gastos por mensaje o escanea tickets con foto.
                  </p>
                </div>
              </div>
              <Badge variant={isPremium ? "mint" : "outline"}>
                {isPremium ? "Disponible" : "Premium"}
              </Badge>
            </div>

            <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-muted-foreground bg-surface-elevated/60 p-4 rounded-xl border border-border/60">
              <li>
                Abre{" "}
                <span className="font-semibold text-foreground">
                  @plurafinanzas_bot
                </span>{" "}
                en Telegram.
              </li>
              <li>
                Envía{" "}
                <code className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-xs text-foreground">
                  /start
                </code>{" "}
                para recibir tu enlace de vinculación.
              </li>
              <li>
                Confirma la vinculación y empieza a enviar texto o fotos de tickets.
              </li>
            </ol>

            <Button
              type="button"
              variant="outline"
              onClick={openTelegram}
              className="w-full"
            >
              <Send className="w-4 h-4" />
              Vincular o administrar Bot de Telegram
            </Button>
          </div>

          {/* Danger Zone: Delete Account */}
          <div className="p-6 rounded-2xl border border-warm-coral/35 bg-card shadow-xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-coral-tint text-coral-ink flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-foreground">
                  Zona de peligro
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Elimina permanentemente tu cuenta, tus workspaces propios y tus datos personales. Si cuentas con Plan Premium activo, tu suscripción en Stripe se cancelará de inmediato para evitar cobros futuros.
                </p>
              </div>
            </div>

            <Dialog
              open={deleteDialogOpen}
              onOpenChange={(next) => {
                setDeleteDialogOpen(next);
                if (!next) {
                  setDeletePassword("");
                  setDeleteAck(false);
                }
              }}
            >
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-warm-coral border-warm-coral/40 hover:bg-coral-tint hover:text-coral-ink"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar mi cuenta permanentemente
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-lg font-display font-bold text-foreground">
                    <AlertTriangle className="w-5 h-5 text-warm-coral" />
                    ¿Eliminar tu cuenta permanentemente?
                  </DialogTitle>
                  <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                    Esta acción es irreversible y cancelará de inmediato cualquier suscripción activa en Stripe.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleDeleteAccount} className="space-y-4 mt-2">
                  <div className="p-3.5 rounded-xl bg-coral-tint/50 border border-warm-coral/30 text-xs text-foreground space-y-1">
                    <p className="font-semibold text-coral-ink">
                      Se eliminará permanentemente:
                    </p>
                    <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                      <li>Tu cuenta, credenciales y vinculación con Telegram</li>
                      <li>Todos los workspaces de los que seas propietario y sus transacciones</li>
                      <li>Tus gastos, gastos fijos y membresías en espacios compartidos</li>
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="delete-account-password"
                      className="text-xs font-semibold"
                    >
                      Confirma con tu contraseña actual
                    </Label>
                    <Input
                      id="delete-account-password"
                      type="password"
                      placeholder="Ingresa tu contraseña"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      required
                      autoComplete="current-password"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={deleteAck}
                      onChange={(e) => setDeleteAck(e.target.checked)}
                      className="mt-0.5 rounded border-input accent-destructive cursor-pointer"
                    />
                    <span>
                      Entiendo que esta operación es permanente e irreversible y que no podré recuperar mis datos después de eliminar mi cuenta.
                    </span>
                  </label>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={deletingAccount}
                      onClick={() => setDeleteDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      variant="destructive"
                      disabled={deletingAccount || !deleteAck || !deletePassword}
                    >
                      {deletingAccount ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Eliminando...
                        </>
                      ) : (
                        "Eliminar cuenta"
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <ProfileInner />
      </AppShell>
    </ProtectedRoute>
  );
}
