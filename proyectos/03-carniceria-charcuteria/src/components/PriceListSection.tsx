"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Drawer } from "vaul";
import {
  LayoutGrid,
  List,
  Plus,
  Scale,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  siteConfig,
  type ButcherProduct,
  type ProductCategory,
} from "@/config/site.config";
import {
  BCV_UNAVAILABLE_LABEL,
  MIN_BUDGET_USD,
  calculateBudgetOrder,
  calculateUnitLineUsd,
  calculateWeightLineUsd,
  convertUsdToVes,
  formatGrams,
  formatUsd,
  formatVes,
  type BcvRateResult,
  type CartOrderItem,
} from "@/lib/pricing";

const CATEGORY_LABELS: Record<"all" | ProductCategory, string> = {
  all: "Todos",
  res: "Res",
  pollo: "Pollo",
  cerdo: "Cerdo",
  charcuteria: "Charcutería",
  quesos: "Quesos",
  combos: "Combos",
};

const BUDGET_PRESETS = [3, 5, 10, 15];

interface PriceListSectionProps {
  bcv: BcvRateResult;
  onAddToCart: (item: CartOrderItem) => void;
}

export function PriceListSection({ bcv, onAddToCart }: PriceListSectionProps) {
  const [category, setCategory] = useState<"all" | ProductCategory>("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [currency, setCurrency] = useState<"USD" | "VES">("USD");

  // Drawer state for configuring weight/budget & cut preference
  const [activeProduct, setActiveProduct] = useState<ButcherProduct | null>(null);
  const [orderMode, setOrderMode] = useState<"weight" | "budget">("weight");
  const [selectedGrams, setSelectedGrams] = useState<number>(500);
  const [budgetAmount, setBudgetAmount] = useState<string>("5");
  const [selectedCut, setSelectedCut] = useState<string>("");
  const [unitQty, setUnitQty] = useState<number>(1);

  const hasValidBcv = typeof bcv.rate === "number" && bcv.rate > 0;
  const effectiveCurrency = currency === "VES" && hasValidBcv ? "VES" : "USD";

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return siteConfig.products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, query]);

  const openConfigurator = (product: ButcherProduct) => {
    if (!product.inStock) return;
    setActiveProduct(product);
    setOrderMode("weight");
    setSelectedGrams(product.weightOptionsGrams?.[0] ?? 500);
    setBudgetAmount("5");
    setSelectedCut(product.cutOptions?.[0] ?? "");
    setUnitQty(1);
  };

  const parsedBudget = Number(budgetAmount);
  const budgetCalc = useMemo(() => {
    if (!activeProduct || activeProduct.saleMode !== "weight") {
      return { budgetUsd: MIN_BUDGET_USD, estimatedGrams: 0 };
    }
    const safeVal = Number.isFinite(parsedBudget) ? parsedBudget : MIN_BUDGET_USD;
    return calculateBudgetOrder(activeProduct.priceUsd, safeVal);
  }, [activeProduct, parsedBudget]);

  const previewLineUsd = useMemo(() => {
    if (!activeProduct) return 0;
    if (activeProduct.saleMode === "unit") {
      return calculateUnitLineUsd(activeProduct.priceUsd, unitQty);
    }
    if (orderMode === "budget") {
      return budgetCalc.budgetUsd;
    }
    return calculateWeightLineUsd(activeProduct.priceUsd, selectedGrams);
  }, [activeProduct, orderMode, selectedGrams, budgetCalc.budgetUsd, unitQty]);

  const handleConfirmAdd = () => {
    if (!activeProduct || !activeProduct.inStock) return;

    const item: CartOrderItem =
      activeProduct.saleMode === "unit"
        ? {
            id: `${activeProduct.id}-${Date.now()}`,
            productId: activeProduct.id,
            productName: activeProduct.name,
            saleMode: "unit",
            orderMode: "unit",
            pricePerUnitUsd: activeProduct.priceUsd,
            quantity: unitQty,
            lineTotalUsd: calculateUnitLineUsd(activeProduct.priceUsd, unitQty),
          }
        : orderMode === "budget"
          ? {
              id: `${activeProduct.id}-${Date.now()}`,
              productId: activeProduct.id,
              productName: activeProduct.name,
              saleMode: "weight",
              orderMode: "budget",
              pricePerUnitUsd: activeProduct.priceUsd,
              grams: budgetCalc.estimatedGrams,
              budgetUsd: budgetCalc.budgetUsd,
              cutPreference: selectedCut || undefined,
              lineTotalUsd: budgetCalc.budgetUsd,
            }
          : {
              id: `${activeProduct.id}-${Date.now()}`,
              productId: activeProduct.id,
              productName: activeProduct.name,
              saleMode: "weight",
              orderMode: "weight",
              pricePerUnitUsd: activeProduct.priceUsd,
              grams: selectedGrams,
              cutPreference: selectedCut || undefined,
              lineTotalUsd: calculateWeightLineUsd(activeProduct.priceUsd, selectedGrams),
            };

    onAddToCart(item);
    setActiveProduct(null);
  };

  return (
    <section
      id="precios"
      className="band-paper-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="butcher-container">
        <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[46ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading">Lista de precios del día</h2>
            <p className="section-lead">
              Pide cada corte por gramos exactos o por presupuesto en dólares, indicando cómo lo
              prefieres picado o rebanado.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            {/* Currency switcher */}
            <div
              role="group"
              aria-label="Moneda de precios"
              className="segmented-track inline-flex items-center gap-1 p-1"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                aria-pressed={effectiveCurrency === "USD"}
                className={`segmented-btn ${effectiveCurrency === "USD" ? "segmented-btn--active" : ""}`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("VES")}
                disabled={!hasValidBcv}
                aria-pressed={effectiveCurrency === "VES"}
                className={`segmented-btn ${effectiveCurrency === "VES" ? "segmented-btn--active" : ""}`}
              >
                Bs. BCV
              </button>
            </div>

            {/* Cards vs Compact Price Sheet view toggle */}
            <div
              role="group"
              aria-label="Modo de visualización"
              className="segmented-track inline-flex items-center gap-1 p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-pressed={viewMode === "cards"}
                className={`segmented-btn inline-flex items-center gap-1.5 ${
                  viewMode === "cards" ? "segmented-btn--active" : ""
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={`segmented-btn inline-flex items-center gap-1.5 ${
                  viewMode === "list" ? "segmented-btn--active" : ""
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lista rápida</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search + Category Pills */}
        <div className="mt-[var(--space-xl)] flex flex-col gap-[var(--space-md)] lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Categorías de carnicería y charcutería"
            className="flex flex-wrap items-center gap-[var(--space-xs)]"
          >
            {(Object.keys(CATEGORY_LABELS) as Array<"all" | ProductCategory>).map((key) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(key)}
                  className={`filter-pill ${active ? "filter-pill--active" : ""}`}
                >
                  {CATEGORY_LABELS[key]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <label htmlFor="product-search" className="sr-only">
              Buscar corte o producto
            </label>
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar solomo, jamón, pechuga…"
              className="field-input pl-10 text-[0.9375rem]"
            />
          </div>
        </div>

        {/* Products View */}
        {filteredProducts.length === 0 ? (
          <p className="mt-[var(--space-xl)] text-[0.9375rem] text-[var(--color-ink-2)]">
            No encontramos productos con esa búsqueda. Prueba otro término o selecciona «Todos».
          </p>
        ) : viewMode === "list" ? (
          /* Sport-inspired ultra-clean tabular price sheet */
          <div className="mt-[var(--space-xl)] border-t border-b border-[var(--color-rule-strong)]">
            <div className="hidden border-b border-[var(--color-rule)] py-[var(--space-sm)] text-[0.8125rem] font-medium text-[var(--color-muted)] md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_10rem_11rem] md:items-center md:gap-[var(--space-md)]">
              <span>Corte o producto</span>
              <span>Rubro</span>
              <span className="text-right">Precio vigente</span>
              <span className="text-right">Pedido</span>
            </div>

            <div className="divide-y divide-[var(--color-rule)]">
              {filteredProducts.map((product) => {
                const ves = convertUsdToVes(product.priceUsd, bcv.rate);
                const unitSuffix = product.saleMode === "weight" ? "/kg" : " c/u";
                const priceDisplay =
                  effectiveCurrency === "VES" && ves !== null
                    ? `${formatVes(ves)}${unitSuffix}`
                    : `${formatUsd(product.priceUsd)}${unitSuffix}`;

                return (
                  <div
                    key={product.id}
                    className="grid grid-cols-1 gap-[var(--space-sm)] py-[var(--space-md)] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_10rem_11rem] md:items-center md:gap-[var(--space-md)]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--color-ink)]">{product.name}</p>
                      <p className="truncate text-[0.8125rem] text-[var(--color-ink-2)]">
                        {product.description}
                      </p>
                    </div>

                    <p className="text-[0.875rem] text-[var(--color-ink-2)]">
                      {CATEGORY_LABELS[product.category]}
                    </p>

                    <div className="md:text-right">
                      <p className="tabular-nums font-semibold text-[var(--color-ink)]">
                        {priceDisplay}
                      </p>
                      <p className="tabular-nums text-[0.75rem] text-[var(--color-muted)]">
                        {effectiveCurrency === "VES"
                          ? `${formatUsd(product.priceUsd)}${unitSuffix}`
                          : ves !== null
                            ? `${formatVes(ves)} BCV`
                            : BCV_UNAVAILABLE_LABEL}
                      </p>
                    </div>

                    <div className="flex md:justify-end">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => openConfigurator(product)}
                        className={
                          product.inStock
                            ? "btn-primary min-h-10 w-full px-4 text-[0.8125rem] md:w-auto"
                            : "btn-secondary min-h-10 w-full cursor-not-allowed px-4 text-[0.8125rem] opacity-55 md:w-auto"
                        }
                      >
                        {product.inStock ? (
                          <>
                            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Elegir peso</span>
                          </>
                        ) : (
                          <span>Agotado hoy</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Rounded 18px editorial cards */
          <div className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-lg)] sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const ves = convertUsdToVes(product.priceUsd, bcv.rate);
              const unitSuffix = product.saleMode === "weight" ? "/kg" : " c/u";
              const primaryPrice =
                effectiveCurrency === "VES" && ves !== null
                  ? `${formatVes(ves)}${unitSuffix}`
                  : `${formatUsd(product.priceUsd)}${unitSuffix}`;

              return (
                <article
                  key={product.id}
                  className="surface-card flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-paper-2)]">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={`object-cover ${!product.inStock ? "grayscale opacity-60" : ""}`}
                      />
                    </div>

                    <div className="flex flex-col gap-[var(--space-xs)] p-[var(--space-lg)] pb-[var(--space-md)]">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
                          {product.name}
                        </h3>
                        <span className="shrink-0 text-[0.75rem] font-medium text-[var(--color-muted)]">
                          {CATEGORY_LABELS[product.category]}
                        </span>
                      </div>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--color-ink-2)]">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-[var(--space-md)] border-t border-[var(--color-rule)] p-[var(--space-lg)] pt-[var(--space-md)]">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="tabular-nums text-[1.375rem] font-semibold text-[var(--color-ink)]">
                          {primaryPrice}
                        </p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--color-muted)]">
                          {effectiveCurrency === "VES"
                            ? `Ref. ${formatUsd(product.priceUsd)}${unitSuffix}`
                            : ves !== null
                              ? `Aprox. ${formatVes(ves)} BCV`
                              : BCV_UNAVAILABLE_LABEL}
                        </p>
                      </div>
                      {product.saleMode === "weight" && product.inStock && (
                        <span className="text-[0.75rem] text-[var(--color-ink-2)]">
                          Por gramos o $
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => openConfigurator(product)}
                      className={
                        product.inStock
                          ? "btn-primary w-full"
                          : "btn-secondary w-full cursor-not-allowed opacity-55"
                      }
                    >
                      {product.inStock ? (
                        <>
                          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            {product.saleMode === "weight"
                              ? "Elegir peso o monto"
                              : "Agregar al pedido"}
                          </span>
                        </>
                      ) : (
                        <span>Agotado temporalmente</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Tactile Vaul Drawer for configuring weight / budget ($) & cut preference */}
      <Drawer.Root
        open={activeProduct !== null}
        onOpenChange={(open) => {
          if (!open) setActiveProduct(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay fixed inset-0 z-50" />
          <Drawer.Content className="drawer-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90svh] max-w-xl flex-col outline-none">
            <div className="mx-auto mt-3 mb-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--color-rule-strong)]" />
            {activeProduct && (
              <div className="flex flex-col gap-[var(--space-lg)] overflow-y-auto px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-xs)]">
                <div className="flex items-start justify-between gap-[var(--space-md)]">
                  <div>
                    <Drawer.Title className="text-[1.375rem] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
                      {activeProduct.name}
                    </Drawer.Title>
                    <Drawer.Description className="tabular-nums mt-0.5 text-[0.9375rem] text-[var(--color-ink-2)]">
                      {formatUsd(activeProduct.priceUsd)}
                      {activeProduct.saleMode === "weight" ? " por kilo" : " por unidad"}
                    </Drawer.Description>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(null)}
                    aria-label="Cerrar selector"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {activeProduct.saleMode === "weight" ? (
                  <>
                    {/* Dual Mode Switch: Por gramos vs Por monto ($) */}
                    <div
                      role="group"
                      aria-label="Modo de compra"
                      className="segmented-track grid grid-cols-2 gap-1 p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setOrderMode("weight")}
                        aria-pressed={orderMode === "weight"}
                        className={`segmented-btn ${orderMode === "weight" ? "segmented-btn--active" : ""}`}
                      >
                        Por gramos
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderMode("budget")}
                        aria-pressed={orderMode === "budget"}
                        className={`segmented-btn ${orderMode === "budget" ? "segmented-btn--active" : ""}`}
                      >
                        Por monto ($)
                      </button>
                    </div>

                    {orderMode === "weight" ? (
                      <div className="flex flex-col gap-[var(--space-xs)]">
                        <span className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                          Selecciona el peso
                        </span>
                        <div className="grid grid-cols-3 gap-[var(--space-xs)] sm:grid-cols-4">
                          {(activeProduct.weightOptionsGrams ?? [250, 500, 1000]).map((g) => {
                            const active = selectedGrams === g;
                            return (
                              <button
                                key={g}
                                type="button"
                                onClick={() => setSelectedGrams(g)}
                                aria-pressed={active}
                                className={`choice-row items-center py-3 text-center tabular-nums ${
                                  active ? "choice-row--active" : ""
                                }`}
                              >
                                <span className="font-semibold text-[var(--color-ink)]">
                                  {formatGrams(g)}
                                </span>
                                <span className="text-[0.75rem] text-[var(--color-ink-2)]">
                                  {formatUsd(calculateWeightLineUsd(activeProduct.priceUsd, g))}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-[var(--space-sm)]">
                        <label
                          htmlFor="budget-usd-input"
                          className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                        >
                          ¿Cuánto deseas pedir en dólares? (mínimo ${MIN_BUDGET_USD})
                        </label>
                        <div className="grid grid-cols-4 gap-[var(--space-xs)]">
                          {BUDGET_PRESETS.map((preset) => {
                            const active = Number(budgetAmount) === preset;
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setBudgetAmount(String(preset))}
                                aria-pressed={active}
                                className={`choice-row items-center py-2.5 tabular-nums font-semibold ${
                                  active ? "choice-row--active" : ""
                                }`}
                              >
                                ${preset}
                              </button>
                            );
                          })}
                        </div>
                        <input
                          id="budget-usd-input"
                          type="number"
                          min={MIN_BUDGET_USD}
                          step="0.5"
                          value={budgetAmount}
                          onChange={(e) => setBudgetAmount(e.target.value)}
                          className="field-input tabular-nums"
                        />
                        <p className="inline-flex items-center gap-1.5 tabular-nums text-[0.875rem] text-[var(--color-ink-2)]">
                          <Scale className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
                          <span>
                            Equivale aprox. a{" "}
                            <strong className="text-[var(--color-ink)]">
                              ~{formatGrams(budgetCalc.estimatedGrams)}
                            </strong>{" "}
                            por {formatUsd(budgetCalc.budgetUsd)}
                          </span>
                        </p>
                      </div>
                    )}

                    {activeProduct.cutOptions && activeProduct.cutOptions.length > 0 && (
                      <fieldset className="flex flex-col gap-[var(--space-xs)]">
                        <legend className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                          ¿Cómo lo preparamos en mostrador?
                        </legend>
                        <div className="flex flex-col gap-[var(--space-xs)]">
                          {activeProduct.cutOptions.map((cut) => {
                            const active = selectedCut === cut;
                            return (
                              <button
                                key={cut}
                                type="button"
                                onClick={() => setSelectedCut(cut)}
                                aria-pressed={active}
                                className={`choice-row py-2.5 text-left ${
                                  active ? "choice-row--active" : ""
                                }`}
                              >
                                {cut}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-between border-t border-b border-[var(--color-rule)] py-[var(--space-md)]">
                    <span className="font-medium text-[var(--color-ink)]">Cantidad de paquetes</span>
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setUnitQty((q) => Math.max(1, q - 1))}
                        className="btn-secondary min-h-10 px-3"
                      >
                        -
                      </button>
                      <span className="tabular-nums min-w-6 text-center font-semibold text-[var(--color-ink)]">
                        {unitQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setUnitQty((q) => Math.min(10, q + 1))}
                        className="btn-secondary min-h-10 px-3"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[0.9375rem] text-[var(--color-ink-2)]">Subtotal estimado</span>
                    <span className="tabular-nums text-[1.375rem] font-semibold text-[var(--color-ink)]">
                      {formatUsd(previewLineUsd)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmAdd}
                    className="btn-primary w-full"
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Agregar al pedido</span>
                  </button>
                </div>
              </div>
            )}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </section>
  );
}
