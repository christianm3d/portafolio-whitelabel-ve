"use client";

import Image from "next/image";
import { ArrowUpRight, Bookmark, Sparkles } from "lucide-react";
import { siteConfig, type LookbookItem } from "@/config/site.config";

interface InspirationMoodboardsSectionProps {
  onSelectDesignForQuote: (design: LookbookItem) => void;
}

export function InspirationMoodboardsSection({
  onSelectDesignForQuote,
}: InspirationMoodboardsSectionProps) {
  const handlePickBoardStyle = (designId: string) => {
    const match = siteConfig.lookbook.find((item) => item.id === designId);
    if (match) {
      onSelectDesignForQuote(match);
    }
    const target = document.getElementById("cotizar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="inspiracion"
      className="band-cream-2 py-[var(--space-2xl)] md:py-[var(--space-3xl)]"
    >
      <div className="atelier-container">
        <div className="flex flex-col gap-[var(--space-md)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[52ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading text-[var(--color-ink)]">
              <span className="mr-3 tabular-nums text-[var(--color-accent)]">02</span>
              ¿Aún sin diseño? Inspírate en Pinterest
            </h2>
            <p className="section-lead text-[var(--color-ink-2)]">
              Curamos 4 tableros con acabados reales que sí trabajamos en mesa. Elige tu idea antes
              de venir y pega el enlace abajo en el cotizador para ahorrar tiempo en tu cita.
            </p>
          </div>

          <a
            href={siteConfig.contact.pinterestUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-fit"
          >
            <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ver todos los tableros</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* 4 Curated Pinterest Moodboard Cards */}
        <div className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.pinterestMoodboards.map((board) => (
            <article
              key={board.id}
              className="moodboard-card card-interactive flex flex-col overflow-hidden p-3"
            >
              <a
                href={board.pinterestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-inner)] bg-[var(--color-paper-2)]"
                aria-label={`Abrir tablero de Pinterest: ${board.title}`}
              >
                <Image
                  src={board.image}
                  alt={`Tablero de inspiración ${board.title}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center"
                />
                <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center rounded-full bg-[var(--glass-dark-bg)] px-2.5 py-1 text-[0.75rem] font-medium text-[var(--color-cream-ink)]">
                  {board.pinsCountLabel}
                </span>
              </a>

              <div className="flex flex-1 flex-col gap-1.5 px-1 pt-3 pb-1">
                <h3 className="font-editorial truncate text-[1.375rem] font-medium leading-tight text-[var(--color-ink)]">
                  {board.title}
                </h3>
                <p className="line-clamp-2 min-h-[2.5rem] text-[0.8125rem] leading-relaxed text-[var(--color-ink-2)]">
                  {board.subtitle}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-2.5">
                  <a
                    href={board.pinterestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-[var(--color-accent)] hover:underline whitespace-nowrap"
                  >
                    <span>Pinterest</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handlePickBoardStyle(board.recommendedDesignId)}
                    className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)] whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Cotizar vibra</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
