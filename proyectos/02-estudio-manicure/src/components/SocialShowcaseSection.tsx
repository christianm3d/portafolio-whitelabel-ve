"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { siteConfig, type LookbookItem } from "@/config/site.config";

interface SocialShowcaseSectionProps {
  spotlightHex: string;
  onSelectDesignForQuote: (design: LookbookItem) => void;
}

export function SocialShowcaseSection({
  spotlightHex,
  onSelectDesignForQuote,
}: SocialShowcaseSectionProps) {
  const handleQuoteFromPost = (designId: string) => {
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
      id="redes"
      className="band-espresso-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="atelier-container">
        <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[50ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading text-[var(--color-cream-ink)]">
              <span className="mr-3 tabular-nums text-[var(--color-champagne)]">04</span>
              En Instagram y TikTok
            </h2>
            <p className="section-lead text-[var(--color-taupe-muted)]">
              Procesos reales en mesa, acabados al detalle y nuestros tonos más pedidos de la
              semana. Toca cualquier publicación para ver el video o cotizar ese estilo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <a
              href={siteConfig.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark"
            >
              <span>Instagram {siteConfig.contact.instagram}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark"
            >
              <span>TikTok {siteConfig.contact.tiktok}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Clean 4-column 9:16 editorial vertical strip (zero heavy embeds) */}
        <div className="mt-[var(--space-xl)] grid grid-cols-2 gap-[var(--space-md)] lg:grid-cols-4">
          {siteConfig.socialPosts.map((post) => (
            <SpotlightSurface
              key={post.id}
              accentHex={spotlightHex}
              className="editorial-tile card-interactive flex flex-col overflow-hidden p-2.5"
            >
              <a
                href={post.postUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver ${post.platformLabel}: ${post.title}`}
                className="relative block aspect-[9/16] w-full overflow-hidden rounded-[var(--radius-inner)] bg-[var(--color-espresso)]"
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="stage-scrim pointer-events-none absolute inset-0"
                />

                {/* Top platform + views badges */}
                <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--glass-dark-bg)] px-2.5 py-1 text-[0.6875rem] font-medium text-[var(--color-cream-ink)]">
                    <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                    <span>{post.platformLabel}</span>
                  </span>
                  <span className="hidden rounded-full bg-[var(--glass-dark-bg)] px-2.5 py-1 text-[0.6875rem] font-medium tabular-nums text-[var(--color-champagne)] sm:inline-flex">
                    {post.metricLabel}
                  </span>
                </div>

                {/* Bottom title overlay */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3">
                  <p className="line-clamp-2 text-[0.875rem] font-medium leading-snug text-[var(--color-cream-ink)]">
                    {post.title}
                  </p>
                </div>
              </a>

              <div className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-0.5">
                <a
                  href={post.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)] whitespace-nowrap"
                >
                  <span>Ver video</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => handleQuoteFromPost(post.linkedDesignId)}
                  className="group inline-flex items-center gap-1 text-[0.75rem] font-semibold text-[var(--color-champagne)] hover:underline whitespace-nowrap"
                >
                  <span>Cotizar</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </SpotlightSurface>
          ))}
        </div>
      </div>
    </section>
  );
}
