import { Calendar, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 pt-[var(--space-md)]">
      <div className="aura-container">
        <nav
          aria-label="Navegación principal"
          className="nav-glass flex min-h-16 items-center justify-between gap-[var(--space-md)] px-[var(--space-md)] sm:px-[var(--space-lg)]"
        >
          <a
            href="#inicio"
            className="inline-flex min-w-0 items-center gap-[var(--space-xs)] font-semibold text-[var(--ink-primary)]"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]"
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-[0.95rem] tracking-[-0.015em] sm:hidden">
              {siteConfig.brand.shortName}
            </span>
            <span className="hidden truncate text-[0.95rem] tracking-[-0.015em] sm:inline">
              {siteConfig.brand.name}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-[var(--space-xs)] sm:gap-[var(--space-sm)]">
            <a href="#servicios" className="nav-link hidden md:inline-flex">
              Servicios
            </a>
            <a href="#ubicacion" className="nav-link hidden md:inline-flex">
              Ubicación
            </a>
            <a href="#agendar" className="btn-primary min-h-11 px-[var(--space-md)] text-[0.875rem]">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Agendar cita</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
