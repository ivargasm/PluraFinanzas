"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";

interface PlanBadgeProps {
  plan: "free" | "premium";
  showUpgradeButton?: boolean;
}

export default function PlanBadge({ plan, showUpgradeButton = true }: PlanBadgeProps) {
  if (plan === "premium") {
    return (
      <Badge variant="mint" className="gap-1">
        <Sparkles className="w-3 h-3" aria-hidden="true" />
        Premium
      </Badge>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Badge variant="outline">Gratuito</Badge>
      {showUpgradeButton && (
        <Link
          href="/pricing"
          className="text-xs font-semibold text-warm-coral hover:text-coral-hover transition-colors"
        >
          Mejorar →
        </Link>
      )}
    </div>
  );
}
