"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  inverted?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 28,
  md: 32,
  lg: 38,
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  inverted = false,
  className,
}: BrandLogoProps) {
  const px = iconSizes[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="pluraLogoGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={inverted ? "#1E6B7B" : "#0F2A38"} />
            <stop offset="100%" stopColor={inverted ? "#2B7A8B" : "#1E6B7B"} />
          </linearGradient>
        </defs>
        <rect
          width="32"
          height="32"
          rx="9"
          fill={inverted ? "rgba(255,255,255,0.14)" : "url(#pluraLogoGrad)"}
          stroke={inverted ? "rgba(125,211,192,0.35)" : "none"}
          strokeWidth={inverted ? "1" : "0"}
        />
        <path
          d="M10.5 23V9H17C19.7614 9 22 11.2386 22 14C22 16.7614 19.7614 19 17 19H13.5V23H10.5ZM13.5 16H16.8C18.015 16 19 15.1046 19 14C19 12.8954 18.015 12 16.8 12H13.5V16Z"
          fill="#5ECBB2"
        />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            size === "sm" && "text-base",
            size === "md" && "text-lg",
            size === "lg" && "text-xl",
            inverted ? "text-white" : "text-foreground"
          )}
        >
          Plura<span className={inverted ? "text-mint-soft" : "text-primary-teal dark:text-fresh-mint"}>Finanzas</span>
        </span>
      )}
    </span>
  );
}
