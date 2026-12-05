"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/Store";
import { BrandLogo } from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { Menu, X, ArrowRight } from "lucide-react";

export function PublicNavbar() {
  const { userAuth, authChecked, userValid } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!authChecked) {
      void userValid();
    }
  }, [authChecked, userValid]);

  const navLinks = [
    { href: "/#caracteristicas", label: "Características" },
    { href: "/#como-funciona", label: "Cómo funciona" },
    { href: "/pricing", label: "Precios" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-card/85 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 focus:outline-none">
          <BrandLogo size="md" />
        </Link>

        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {userAuth ? (
            <Button asChild variant="default" size="sm">
              <Link href="/dashboard">
                Ir al Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">Iniciar sesión</Link>
              </Button>
              <Button asChild variant="coral" size="sm">
                <Link href="/auth/register">Crear cuenta gratis</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1.5">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {userAuth ? (
              <Button asChild variant="default" className="w-full" onClick={() => setMobileOpen(false)}>
                <Link href="/dashboard">Ir al Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/auth/login">Iniciar sesión</Link>
                </Button>
                <Button asChild variant="coral" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/auth/register">Crear cuenta gratis</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default PublicNavbar;
