"use client";

import Link from "next/link";
import { PackageSearch, Scale, ShoppingBag } from "lucide-react";
import { siteConfig } from "@/config/site.config";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 pt-[var(--space-md)]">
      <div className="butcher-container">
        <nav
          aria-label="Navegación principal"
          className="nav-glass flex min-h-16 items-center justify-between gap-[var(--space-md)] px-[var(--space-md)] sm:px-[var(--space-lg)]"
        >
          <a
            href="#inicio"
            className="inline-flex min-w-0 items-center gap-[var(--space-xs)] font-semibold text-[var(--color-ink)]"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
            >
              <Scale className="h-4 w-4" />
            </span>
            <span className="text-[0.95rem] tracking-[-0.015em]">
              {siteConfig.brand.shortName}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-[var(--space-xs)] sm:gap-[var(--space-sm)]">
            <a href="#precios" className="nav-link hidden md:inline-flex">
              Lista de precios
            </a>
            <a href="#combos" className="nav-link hidden md:inline-flex">
              Combos
            </a>
            <Link href="/pedido/CAR-1001" className="nav-link hidden sm:inline-flex gap-1.5">
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>Rastrear</span>
            </Link>
            <button
              type="button"
              onClick={onOpenCart}
              className="btn-primary min-h-11 px-[var(--space-md)] text-[0.875rem]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {cartCount > 0 ? `Pedido (${cartCount})` : "Armar pedido"}
              </span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
