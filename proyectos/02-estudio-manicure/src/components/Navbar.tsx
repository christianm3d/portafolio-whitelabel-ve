import { Calendar } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 pt-[var(--space-md)]">
      <div className="atelier-container">
        <nav
          aria-label="Navegación principal"
          className="nav-glass flex min-h-16 items-center justify-between gap-[var(--space-md)] px-[var(--space-md)] sm:px-[var(--space-lg)]"
        >
          <a
            href="#inicio"
            className="inline-flex min-w-0 flex-col leading-none text-[var(--color-cream-ink)]"
          >
            <span className="brand-wordmark italic">
              {siteConfig.brand.shortName.split(" ")[0]}
            </span>
            <span className="brand-submark mt-0.5 hidden sm:block">
              Nude Nail Studio
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-[var(--space-xs)] sm:gap-[var(--space-sm)]">
            <a href="#catalogo" className="nav-link hidden md:inline-flex">
              Catálogo
            </a>
            <a href="#cotizar" className="nav-link hidden md:inline-flex">
              Cotizador
            </a>
            <a href="#estudio" className="nav-link hidden md:inline-flex">
              Estudio
            </a>
            <a
              href="#cotizar"
              className="btn-champagne min-h-10 px-[var(--space-md)] text-[0.875rem]"
            >
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reservar</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
