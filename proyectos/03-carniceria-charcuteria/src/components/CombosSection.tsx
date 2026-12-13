"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { siteConfig, type ButcherProduct } from "@/config/site.config";
import {
  BCV_UNAVAILABLE_LABEL,
  convertUsdToVes,
  formatUsd,
  formatVes,
  type BcvRateResult,
  type CartOrderItem,
} from "@/lib/pricing";

interface CombosSectionProps {
  bcv: BcvRateResult;
  onAddCombo: (item: CartOrderItem) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function CombosSection({ bcv, onAddCombo }: CombosSectionProps) {
  const combos = siteConfig.products.filter(
    (product) => product.category === "combos" && product.inStock,
  );

  if (combos.length === 0) return null;

  const handleQuickAdd = (combo: ButcherProduct) => {
    onAddCombo({
      id: `${combo.id}-${Date.now()}`,
      productId: combo.id,
      productName: combo.name,
      saleMode: "unit",
      orderMode: "unit",
      pricePerUnitUsd: combo.priceUsd,
      quantity: 1,
      lineTotalUsd: combo.priceUsd,
    });
  };

  return (
    <section
      id="combos"
      className="py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="butcher-container">
        <div className="flex max-w-[46ch] flex-col gap-[var(--space-sm)]">
          <h2 className="section-heading">Combos armados para la semana</h2>
          <p className="section-lead">
            Paquetes de precio cerrado para parrilla o mercado familiar listos para agregar en un
            toque.
          </p>
        </div>

        <div className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-xl)] lg:grid-cols-2">
          {combos.map((combo, index) => {
            const ves = convertUsdToVes(combo.priceUsd, bcv.rate);
            return (
              <motion.article
                key={combo.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.42, delay: index * 0.08, ease: EASE_OUT }}
                className="grid grid-cols-1 gap-[var(--space-lg)] border-t border-[var(--color-rule)] pt-[var(--space-lg)] sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-center"
              >
                <div className="stage-frame card-interactive relative aspect-[4/3] w-full">
                  <Image
                    src={combo.image}
                    alt={combo.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-col gap-[var(--space-sm)]">
                  <h3 className="truncate text-[1.25rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
                    {combo.name}
                  </h3>
                  <p className="line-clamp-2 min-h-[2.85rem] text-[0.9375rem] leading-relaxed text-[var(--color-ink-2)]">
                    {combo.description}
                  </p>
                  <div className="pt-1">
                    <p className="tabular-nums text-[1.5rem] font-semibold text-[var(--color-ink)]">
                      {formatUsd(combo.priceUsd)}
                    </p>
                    <p className="tabular-nums text-[0.8125rem] text-[var(--color-muted)]">
                      {ves !== null ? `Aprox. ${formatVes(ves)} BCV` : BCV_UNAVAILABLE_LABEL}
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(combo)}
                      className="btn-primary w-full sm:w-fit"
                    >
                      <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Agregar combo</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
