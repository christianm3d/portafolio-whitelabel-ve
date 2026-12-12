"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Drawer } from "vaul";
import { z } from "zod";
import {
  Check,
  MessageCircle,
  Scale,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site.config";
import type { FulfillmentType } from "@/lib/order-state";
import { getOrderProvider } from "@/lib/orders";
import {
  calculateOrderTotals,
  formatGrams,
  formatOrderTotalSummary,
  formatUsd,
  type BcvRateResult,
  type CartOrderItem,
} from "@/lib/pricing";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
} from "@/lib/whatsapp";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(3, "Ingresa tu nombre (mínimo 3 caracteres)."),
  customerWhatsapp: z
    .string()
    .trim()
    .refine(
      (v) => isValidVenezuelanMobile(v),
      "Ingresa un número móvil venezolano válido (0412, 0414, 0416, 0422, 0424 o 0426).",
    ),
  paymentMethod: z.string().min(1),
  deliveryAddress: z.string().optional(),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartOrderItem[];
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  bcv: BcvRateResult;
}

export function CartDrawer({
  open,
  onOpenChange,
  items,
  onRemoveItem,
  onClearCart,
  bcv,
}: CartDrawerProps) {
  const router = useRouter();
  const [fulfillment, setFulfillment] = useState<FulfillmentType>("pickup");
  const [zoneId, setZoneId] = useState<string>(siteConfig.delivery.zones[0]?.id ?? "");
  const [addressError, setAddressError] = useState<string | null>(null);

  const selectedZone = useMemo(
    () => siteConfig.delivery.zones.find((z) => z.id === zoneId) ?? siteConfig.delivery.zones[0],
    [zoneId],
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals(
        items,
        fulfillment,
        fulfillment === "delivery" ? (selectedZone?.feeUsd ?? null) : 0,
        bcv.rate,
      ),
    [items, fulfillment, selectedZone, bcv.rate],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerWhatsapp: "",
      paymentMethod: siteConfig.payments.methods[0] ?? "Pago Móvil (Tasa BCV)",
      deliveryAddress: "",
    },
  });

  const onSubmit = async (values: CheckoutValues) => {
    if (items.length === 0) return;

    if (fulfillment === "delivery" && (!values.deliveryAddress || values.deliveryAddress.trim().length < 6)) {
      setAddressError("Indica dirección y punto de referencia para el delivery.");
      return;
    }
    setAddressError(null);

    const provider = getOrderProvider();
    const record = await provider.createOrder({
      customerName: values.customerName,
      customerWhatsapp: values.customerWhatsapp,
      fulfillment,
      deliveryZoneLabel: fulfillment === "delivery" ? selectedZone?.label : undefined,
      deliveryAddress: fulfillment === "delivery" ? values.deliveryAddress : undefined,
      paymentMethod: values.paymentMethod,
      items,
      totals,
    });

    const waMessage = buildOrderWhatsAppMessage({
      orderCode: record.code,
      items,
      fulfillment,
      deliveryZoneLabel: record.deliveryZoneLabel,
      deliveryAddress: record.deliveryAddress,
      totals,
      paymentMethod: values.paymentMethod,
      customerName: values.customerName,
      bcvRate: bcv.rate,
      siteUrl: siteConfig.brand.siteUrl,
      runtimeOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
    });

    const waUrl = buildWhatsAppUrl(siteConfig.contact.whatsappNumber, waMessage);

    onClearCart();
    reset();
    onOpenChange(false);
    toast.success(`Pedido #${record.code} creado — abriendo seguimiento`);
    router.push(`/pedido/${encodeURIComponent(record.code)}?wa=${encodeURIComponent(waUrl)}`);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="drawer-overlay fixed inset-0 z-50" />
        <Drawer.Content className="drawer-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92svh] max-w-2xl flex-col outline-none">
          <div className="mx-auto mt-3 mb-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--color-rule-strong)]" />
          <div className="flex flex-col gap-[var(--space-lg)] overflow-y-auto px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-xs)]">
            <div className="flex items-start justify-between gap-[var(--space-md)]">
              <div>
                <Drawer.Title className="text-[1.375rem] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
                  Tu pedido ({items.length})
                </Drawer.Title>
                <Drawer.Description className="mt-0.5 text-[0.875rem] text-[var(--color-ink-2)]">
                  Revisa cortes, modalidad de entrega y genera tu código de seguimiento.
                </Drawer.Description>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Cerrar carrito"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-[var(--space-sm)] py-[var(--space-2xl)] text-center">
                <ShoppingBag className="h-8 w-8 text-[var(--color-muted)]" aria-hidden="true" />
                <p className="font-medium text-[var(--color-ink)]">Aún no has agregado cortes</p>
                <p className="text-[0.875rem] text-[var(--color-ink-2)]">
                  Elige cualquier producto de la lista por gramos o por monto en dólares.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-[var(--space-lg)]">
                {/* Cart items hairline list */}
                <ul className="divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)]">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-[var(--space-md)] py-[var(--space-sm)]"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--color-ink)]">{item.productName}</p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                          {item.orderMode === "budget"
                            ? `Por monto: ~${formatGrams(item.grams ?? 0)} (${formatUsd(item.lineTotalUsd)})`
                            : item.orderMode === "weight"
                              ? `Peso: ${formatGrams(item.grams ?? 0)}`
                              : `Cantidad: ${item.quantity ?? 1}`}
                          {item.cutPreference ? ` — ${item.cutPreference}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                          {formatUsd(item.lineTotalUsd)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Quitar ${item.productName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-accent)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Pickup vs Delivery selector */}
                <div className="flex flex-col gap-[var(--space-sm)]">
                  <span className="text-[0.875rem] font-semibold text-[var(--color-ink)]">
                    Modalidad de entrega
                  </span>
                  <div
                    role="group"
                    aria-label="Modalidad de entrega"
                    className="segmented-track grid grid-cols-2 gap-1 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setFulfillment("pickup")}
                      aria-pressed={fulfillment === "pickup"}
                      className={`segmented-btn ${fulfillment === "pickup" ? "segmented-btn--active" : ""}`}
                    >
                      Retiro en tienda
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment("delivery")}
                      aria-pressed={fulfillment === "delivery"}
                      className={`segmented-btn inline-flex items-center justify-center gap-1.5 ${
                        fulfillment === "delivery" ? "segmented-btn--active" : ""
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delivery en moto</span>
                    </button>
                  </div>

                  {fulfillment === "delivery" && (
                    <div className="flex flex-col gap-[var(--space-sm)] pt-1">
                      <label htmlFor="deliveryZone" className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                        Zona de entrega
                      </label>
                      <select
                        id="deliveryZone"
                        value={zoneId}
                        onChange={(e) => setZoneId(e.target.value)}
                        className="field-input"
                      >
                        {siteConfig.delivery.zones.map((zone) => (
                          <option key={zone.id} value={zone.id}>
                            {zone.label}
                            {zone.feeUsd !== null ? ` (+${formatUsd(zone.feeUsd)})` : ""}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="deliveryAddress"
                          className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                        >
                          Dirección y punto de referencia
                        </label>
                        <input
                          id="deliveryAddress"
                          type="text"
                          placeholder="Ej. Av. Francisco de Miranda, Res. Parque, Piso 4"
                          className="field-input"
                          {...register("deliveryAddress")}
                        />
                        {addressError && (
                          <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                            {addressError}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Customer fields */}
                <div className="grid grid-cols-1 gap-[var(--space-sm)] sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="customerName" className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                      Nombre y apellido
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      placeholder="Ej. Carlos Méndez"
                      className="field-input"
                      {...register("customerName")}
                    />
                    {errors.customerName && (
                      <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                        {errors.customerName.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="customerWhatsapp"
                      className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                    >
                      Teléfono WhatsApp
                    </label>
                    <input
                      id="customerWhatsapp"
                      type="tel"
                      placeholder="0414 / 0422 / 0412…"
                      className="field-input tabular-nums"
                      {...register("customerWhatsapp")}
                    />
                    {errors.customerWhatsapp && (
                      <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                        {errors.customerWhatsapp.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="paymentMethod" className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                    Método de pago previsto
                  </label>
                  <select id="paymentMethod" className="field-input" {...register("paymentMethod")}>
                    {siteConfig.payments.methods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Scale tolerance & totals summary */}
                <div className="flex flex-col gap-[var(--space-xs)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[0.875rem] text-[var(--color-ink-2)]">Subtotal productos</span>
                    <span className="tabular-nums font-medium text-[var(--color-ink)]">
                      {formatUsd(totals.itemsSubtotalUsd)}
                    </span>
                  </div>
                  {fulfillment === "delivery" && (
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[0.875rem] text-[var(--color-ink-2)]">Delivery</span>
                      <span className="tabular-nums font-medium text-[var(--color-ink)]">
                        {totals.deliveryPending
                          ? "Por confirmar"
                          : formatUsd(totals.deliveryFeeUsd ?? 0)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between gap-2 border-t border-[var(--color-rule)] pt-2">
                    <span className="font-semibold text-[var(--color-ink)]">Total estimado</span>
                    <span className="tabular-nums text-right text-[1rem] font-semibold text-[var(--color-ink)]">
                      {formatOrderTotalSummary(totals, bcv.rate)}
                    </span>
                  </div>
                  <p className="mt-1 flex items-start gap-1.5 text-[0.8125rem] text-[var(--color-muted)]">
                    <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>{siteConfig.delivery.scaleToleranceNote}</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full"
                >
                  {isSubmitting ? (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Confirmar pedido y abrir seguimiento</span>
                </button>
              </form>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
