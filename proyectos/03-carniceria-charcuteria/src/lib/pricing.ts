export const BCV_UNAVAILABLE_LABEL = "Tasa BCV sujeta a verificación";
export const MIN_BUDGET_USD = 1;

export interface BcvRateResult {
  rate: number | null;
  updatedAt: string | null;
  source: string | null;
}

export type CartItemMode = "weight" | "budget" | "unit";

export interface CartOrderItem {
  id: string;
  productId: string;
  productName: string;
  saleMode: "weight" | "unit";
  orderMode: CartItemMode;
  pricePerUnitUsd: number; // $/kg for weight, $/unit for unit
  grams?: number; // exact grams for weight mode, or estimated grams for budget mode
  budgetUsd?: number; // requested USD amount in budget mode (min $1)
  quantity?: number; // count for unit mode
  cutPreference?: string;
  lineTotalUsd: number;
}

export interface OrderTotals {
  itemsSubtotalUsd: number;
  deliveryFeeUsd: number | null; // null = delivery fee pending confirmation (NEVER coerced to 0)
  deliveryPending: boolean;
  totalUsd: number; // items + fee when known, or items subtotal when deliveryPending
  totalVes: number | null;
}

function toCents(amountUsd: number): number {
  return Math.round((amountUsd + Number.EPSILON) * 100);
}

function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

export function convertUsdToVes(
  priceUsd: number,
  bcvRate: number | null | undefined,
): number | null {
  if (typeof bcvRate !== "number" || !Number.isFinite(bcvRate) || bcvRate <= 0) {
    return null;
  }
  if (!Number.isFinite(priceUsd) || priceUsd < 0) {
    return null;
  }
  const cents = toCents(priceUsd);
  return Math.round(((cents * bcvRate) / 100 + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number): string {
  const fixed = fromCents(toCents(amount));
  return `$${fixed.toFixed(2)}`;
}

export function formatVes(amount: number): string {
  const formatted = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `Bs. ${formatted}`;
}

export function formatGrams(grams: number): string {
  if (grams >= 1000 && grams % 1000 === 0) {
    return `${grams / 1000} kg`;
  }
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2).replace(/\.?0+$/, "")} kg`;
  }
  return `${Math.round(grams)} g`;
}

/**
 * Computes line total in USD for a weight-based item using integer-cent arithmetic.
 */
export function calculateWeightLineUsd(pricePerKgUsd: number, grams: number): number {
  if (!Number.isFinite(pricePerKgUsd) || !Number.isFinite(grams) || pricePerKgUsd <= 0 || grams <= 0) {
    return 0;
  }
  const centsPerKg = toCents(pricePerKgUsd);
  const lineCents = Math.round((centsPerKg * grams) / 1000);
  return fromCents(lineCents);
}

/**
 * "Por monto ($)" Venezuelan butcher mode:
 * Enforces a $1 minimum budget and rounds estimated grams to clean multiples of 5g (< 250g) or 10g (>= 250g).
 */
export function calculateBudgetOrder(
  pricePerKgUsd: number,
  requestedBudgetUsd: number,
): { budgetUsd: number; estimatedGrams: number } {
  const safeBudget = Math.max(MIN_BUDGET_USD, fromCents(toCents(requestedBudgetUsd)));
  if (!Number.isFinite(pricePerKgUsd) || pricePerKgUsd <= 0) {
    return { budgetUsd: safeBudget, estimatedGrams: 0 };
  }

  const rawGrams = (safeBudget / pricePerKgUsd) * 1000;
  const step = rawGrams >= 250 ? 10 : 5;
  const estimatedGrams = Math.max(step, Math.round(rawGrams / step) * step);

  return {
    budgetUsd: safeBudget,
    estimatedGrams,
  };
}

/**
 * Calculates unit/combo line total in integer cents.
 */
export function calculateUnitLineUsd(unitPriceUsd: number, quantity: number): number {
  const safeQty = Math.max(1, Math.floor(quantity));
  return fromCents(toCents(unitPriceUsd) * safeQty);
}

/**
 * Calculates full order totals.
 * CRITICAL: When fulfillment is "delivery" and deliveryFeeUsd is null ("otras zonas"),
 * NEVER coerce null to 0; set deliveryPending = true so UI and WhatsApp display
 * "Total productos ($XX.XX) + delivery por confirmar".
 */
export function calculateOrderTotals(
  items: Array<Pick<CartOrderItem, "lineTotalUsd">>,
  fulfillment: "pickup" | "delivery",
  deliveryFeeUsd: number | null,
  bcvRate?: number | null,
): OrderTotals {
  const subtotalCents = items.reduce((acc, item) => acc + toCents(item.lineTotalUsd), 0);
  const itemsSubtotalUsd = fromCents(subtotalCents);

  if (fulfillment === "pickup") {
    return {
      itemsSubtotalUsd,
      deliveryFeeUsd: 0,
      deliveryPending: false,
      totalUsd: itemsSubtotalUsd,
      totalVes: convertUsdToVes(itemsSubtotalUsd, bcvRate),
    };
  }

  if (deliveryFeeUsd === null) {
    return {
      itemsSubtotalUsd,
      deliveryFeeUsd: null,
      deliveryPending: true,
      totalUsd: itemsSubtotalUsd,
      totalVes: convertUsdToVes(itemsSubtotalUsd, bcvRate),
    };
  }

  const feeCents = toCents(Math.max(0, deliveryFeeUsd));
  const totalUsd = fromCents(subtotalCents + feeCents);

  return {
    itemsSubtotalUsd,
    deliveryFeeUsd: fromCents(feeCents),
    deliveryPending: false,
    totalUsd,
    totalVes: convertUsdToVes(totalUsd, bcvRate),
  };
}

export function formatOrderTotalSummary(
  totals: OrderTotals,
  bcvRate: number | null | undefined,
): string {
  const ves = convertUsdToVes(totals.totalUsd, bcvRate);
  const vesPart = ves !== null ? ` / ${formatVes(ves)} BCV` : ` (${BCV_UNAVAILABLE_LABEL})`;

  if (totals.deliveryPending) {
    return `Total productos (${formatUsd(totals.itemsSubtotalUsd)}${vesPart}) + delivery por confirmar`;
  }

  return `${formatUsd(totals.totalUsd)}${vesPart}`;
}
