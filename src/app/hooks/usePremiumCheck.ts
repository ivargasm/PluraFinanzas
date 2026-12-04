import { useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useAuthStore } from "../store/Store";

export const FREE_WORKSPACE_LIMIT = 2;

/**
 * Hook para bloquear features específicas con modal de upgrade.
 * Valida lógica híbrida: user.plan === 'premium' OR workspace.plan === 'premium'.
 */
export function usePremiumFeatureGuard() {
  const { user } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const checkPremium = () => {
    if (!user) {
      setShowUpgradeModal(true);
      return false;
    }

    const hasUserPremium = user.plan === "premium";
    const hasWorkspacePremium = currentWorkspace?.plan === "premium";

    if (!hasUserPremium && !hasWorkspacePremium) {
      setShowUpgradeModal(true);
      return false;
    }
    return true;
  };

  return {
    isPremium: user?.plan === "premium" || currentWorkspace?.plan === "premium",
    showUpgradeModal,
    setShowUpgradeModal,
    checkPremium,
  };
}

/**
 * Hook para verificar límites de creación de workspaces (Plan Free: máximo 2 como propietario).
 */
export function useWorkspaceLimit() {
  const { workspaces } = useWorkspaceStore();
  const { user } = useAuthStore();

  const ownedCount = user
    ? (workspaces ?? []).filter((ws) => ws.owner_id === Number(user.id)).length
    : 0;

  const canCreateWorkspace = Boolean(
    user && (user.plan === "premium" || ownedCount < FREE_WORKSPACE_LIMIT)
  );

  return { canCreateWorkspace, ownedCount, limit: FREE_WORKSPACE_LIMIT };
}
