"use client";

import { useState, useCallback, useEffect } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useAuthStore } from "../store/Store";
import {
  getWorkspaceMembers,
  addWorkspaceMember,
  removeWorkspaceMember,
  getWorkspaceInvitations,
  resendWorkspaceInvitation,
  cancelWorkspaceInvitation,
} from "../lib/api";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Users,
  Mail,
  Trash2,
  Crown,
  Shield,
  User,
  AlertCircle,
  Clock,
  RotateCw,
  X,
} from "lucide-react";

interface Member {
  user_id: number;
  workspace_id: number;
  role: string;
  username: string;
  email: string;
}

interface PendingInvitation {
  id: number;
  workspace_id: number;
  email: string;
  role: string;
  created_at: string;
  expires_at: string;
  is_expired: boolean;
}

interface MemberManagerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export default function MemberManager({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: MemberManagerProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { user } = useAuthStore();
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [email, setEmail] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);
  const [busyInvitationId, setBusyInvitationId] = useState<number | null>(null);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const currentMember = members.find((m) => String(m.user_id) === String(user?.id));
  const canManageInvitations =
    currentMember?.role === "owner" || currentMember?.role === "admin";

  const activePendingCount = invitations.filter((inv) => !inv.is_expired).length;
  const isFreePlanWorkspace =
    user?.plan !== "premium" && currentWorkspace?.plan !== "premium";
  const isLimitReached =
    isFreePlanWorkspace && members.length + activePendingCount >= 2;

  const loadData = useCallback(async () => {
    if (!currentWorkspace) return;
    try {
      const membersData: Member[] = await getWorkspaceMembers(
        API_URL,
        currentWorkspace.id
      );
      setMembers(membersData);

      const me = membersData.find((m) => String(m.user_id) === String(user?.id));
      if (me?.role === "owner" || me?.role === "admin") {
        const invitationsData = await getWorkspaceInvitations(
          API_URL,
          currentWorkspace.id
        ).catch(() => []);
        setInvitations(invitationsData);
      } else {
        setInvitations([]);
      }
    } catch (error) {
      console.error("Error loading workspace members/invitations:", error);
    }
  }, [currentWorkspace, user?.id]);

  useEffect(() => {
    let active = true;
    const fetchIfOpen = async () => {
      if (open && currentWorkspace && active) {
        await loadData();
      }
    };
    void fetchIfOpen();
    return () => {
      active = false;
    };
  }, [open, currentWorkspace, loadData]);

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
    if (next && currentWorkspace) {
      void loadData();
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace || !email.trim()) return;

    if (isLimitReached) {
      toast.error(
        "El Plan Gratuito permite máximo 2 miembros (incluyendo invitaciones pendientes). Actualiza a Premium para invitar más."
      );
      return;
    }

    try {
      const result = await addWorkspaceMember(
        API_URL,
        currentWorkspace.id,
        email.trim()
      );
      setEmail("");
      await loadData();
      toast.success(result.message || "Invitación enviada exitosamente");
    } catch (error: unknown) {
      const errorMsg =
        error instanceof Error ? error.message : "Error al enviar invitación";
      toast.error(errorMsg);
    }
  };

  const handleRemove = async (userId: number) => {
    if (!currentWorkspace) return;
    try {
      await removeWorkspaceMember(API_URL, currentWorkspace.id, userId);
      await loadData();
      toast.success("Miembro eliminado");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al eliminar miembro"
      );
    }
  };

  const handleResendInvitation = async (invitationId: number) => {
    if (!currentWorkspace) return;
    setBusyInvitationId(invitationId);
    try {
      await resendWorkspaceInvitation(API_URL, currentWorkspace.id, invitationId);
      await loadData();
      toast.success("Invitación reenviada por correo");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al reenviar invitación"
      );
    } finally {
      setBusyInvitationId(null);
    }
  };

  const handleCancelInvitation = async (invitationId: number) => {
    if (!currentWorkspace) return;
    setBusyInvitationId(invitationId);
    try {
      await cancelWorkspaceInvitation(API_URL, currentWorkspace.id, invitationId);
      await loadData();
      toast.success("Invitación cancelada");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al cancelar invitación"
      );
    } finally {
      setBusyInvitationId(null);
    }
  };

  const renderRoleBadge = (role: string) => {
    if (role === "owner") {
      return (
        <Badge variant="mint" className="gap-1 text-[11px]">
          <Crown className="w-3 h-3" />
          Owner
        </Badge>
      );
    }
    if (role === "admin") {
      return (
        <Badge variant="default" className="gap-1 text-[11px]">
          <Shield className="w-3 h-3" />
          Admin
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="gap-1 text-[11px]">
        <User className="w-3 h-3" />
        Miembro
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Users className="w-4 h-4" />
            <span>Miembros</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-xl max-h-[85vh] flex flex-col p-0 overflow-hidden bg-card border-border">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-lg font-display font-bold text-foreground">
            Miembros de {currentWorkspace?.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Invita a pareja, familia o amigos para registrar gastos en equipo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          <form onSubmit={handleAdd} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLimitReached}
                  className="pl-9"
                />
              </div>
              <Button type="submit" disabled={isLimitReached}>
                Invitar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Si aún no tiene cuenta, recibirá un correo para registrarse y unirse automáticamente.
            </p>
            {isLimitReached && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-coral-tint text-coral-ink text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Límite alcanzado: el Plan Gratuito permite hasta 2 miembros (incluyendo invitaciones pendientes). Cancela una invitación pendiente o actualiza a Premium.
                </span>
              </div>
            )}
          </form>

          {/* Current Members */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Miembros actuales ({members.length}
              {isFreePlanWorkspace ? " / 2" : ""})
            </h4>
            {members.map((member) => {
              const initials = (member.username || member.email || "U")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={member.user_id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-surface-elevated/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-primary/15 text-primary-teal dark:text-fresh-mint flex items-center justify-center text-xs font-bold shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {member.username}
                        </p>
                        {renderRoleBadge(member.role)}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {member.email}
                      </p>
                    </div>
                  </div>
                  {member.role !== "owner" && canManageInvitations && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleRemove(member.user_id)}
                      className="text-muted-foreground hover:text-warm-coral shrink-0"
                      aria-label={`Eliminar a ${member.username}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pending Invitations (only visible to owner/admin) */}
          {canManageInvitations && (
          <div className="space-y-2.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Invitaciones pendientes ({invitations.length})
              </h4>
            </div>

            {invitations.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3 px-3 rounded-xl border border-dashed border-border text-center">
                No hay invitaciones pendientes en este workspace.
              </p>
            ) : (
              <div className="space-y-2">
                {invitations.map((inv) => {
                  const isBusy = busyInvitationId === inv.id;
                  const expiresLabel = new Date(inv.expires_at).toLocaleDateString(
                    "es-MX",
                    { day: "numeric", month: "short", year: "numeric" }
                  );
                  return (
                    <div
                      key={inv.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-surface-elevated/30"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-amber-tint text-amber-ink flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {inv.email}
                            </p>
                            {inv.is_expired ? (
                              <Badge variant="coral" className="text-[10px] py-0">
                                Expirada
                              </Badge>
                            ) : (
                              <Badge variant="warning" className="text-[10px] py-0">
                                Pendiente
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {inv.is_expired
                              ? `Expiró el ${expiresLabel}`
                              : `Vence el ${expiresLabel}`}
                          </p>
                        </div>
                      </div>

                      {canManageInvitations && (
                        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleResendInvitation(inv.id)}
                            className="h-8 text-xs"
                          >
                            <RotateCw
                              className={`w-3.5 h-3.5 ${isBusy ? "animate-spin" : ""}`}
                            />
                            Reenviar
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={isBusy}
                            onClick={() => handleCancelInvitation(inv.id)}
                            className="h-8 w-8 text-muted-foreground hover:text-warm-coral"
                            aria-label={`Cancelar invitación a ${inv.email}`}
                            title="Cancelar invitación"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
