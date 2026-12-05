import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "outline" | "success" | "warning" | "destructive" | "mint" | "coral";
  className?: string;
}

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  const variantClasses = {
    default: "bg-primary/12 text-primary-teal dark:text-fresh-mint",
    outline: "border border-border text-muted-foreground bg-transparent",
    success: "bg-mint-tint text-mint-ink",
    mint: "bg-mint-tint text-mint-ink",
    warning: "bg-amber-tint text-amber-ink",
    destructive: "bg-coral-tint text-coral-ink",
    coral: "bg-coral-tint text-coral-ink",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
