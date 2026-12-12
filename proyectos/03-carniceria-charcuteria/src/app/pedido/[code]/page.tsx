"use client";

import { use, useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { toast, Toaster } from "sonner";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Scale,
} from "lucide-react";
import { siteConfig } from "@/config/site.config";
import {
  ORDER_STATUS_LABELS,
  getFlowSteps,
} from "@/lib/order-state";
import { getOrderProvider, type OrderRecord } from "@/lib/orders";
import {
  BCV_UNAVAILABLE_LABEL,
  convertUsdToVes,
  formatGrams,
  formatOrderTotalSummary,
  formatUsd,
  formatVes,
  type BcvRateResult,
} from "@/lib/pricing";
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const decodedCode = decodeURIComponent(code).toUpperCase();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [bcv, setBcv] = useState<BcvRateResult>({
    rate: null,
    updatedAt: null,
    source: null,
  });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30 });

  useEffect(() => {
    let active = true;
    const provider = getOrderProvider();

    const loadOrder = async () => {
      const found = await provider.getOrderByCode(decodedCode);
      if (active) {
        setOrder(found);
        setLoading(false);
      }
    };

    void loadOrder();
    const unsubscribe = provider.subscribe(() => {
      void loadOrder();
    });

    void fetch("/api/bcv-rate")
      .then((res) => (res.ok ? (res.json() as Promise<BcvRateResult>) : null))
      .then((data) => {
        if (active && data && typeof data.rate === "number" && data.rate > 0) {
          setBcv(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      unsubscribe();
    };
  }, [decodedCode]);

  const handleCopyPagoMovil = async () => {
    const pm = siteConfig.payments.pagoMovil;
    try {
      await navigator.clipboard.writeText(
        `Banco: ${pm.bank}\nRIF: ${pm.rif}\nTeléfono: ${pm.phone}\n${pm.verificationNote}`,
      );
      toast.success("Datos de Pago Móvil copiados");
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  const handleTicketMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 6,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const resetTicketTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 30 });

  const flowSteps = order ? getFlowSteps(order.fulfillment) : [];
  const currentStepIdx = order ? flowSteps.indexOf(order.status) : -1;

  const whatsappHref = order
    ? buildWhatsAppUrl(
        siteConfig.contact.whatsappNumber,
        buildOrderWhatsAppMessage({
          orderCode: order.code,
          items: order.items,
          fulfillment: order.fulfillment,
          deliveryZoneLabel: order.deliveryZoneLabel,
          deliveryAddress: order.deliveryAddress,
          totals: order.totals,
          paymentMethod: order.paymentMethod,
          customerName: order.customerName,
          bcvRate: bcv.rate,
          siteUrl: siteConfig.brand.siteUrl,
          runtimeOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
        }),
      )
    : "#";

  return (
    <div className="min-h-[100svh] bg-[var(--color-paper)] py-[var(--space-xl)]">
      <Toaster position="top-center" richColors />
      <div className="butcher-container flex flex-col gap-[var(--space-xl)]">
        <header className="flex flex-col gap-[var(--space-sm)] border-b border-[var(--color-rule)] pb-[var(--space-lg)] md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-[var(--space-xs)]">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-1.5 text-[0.875rem] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a {siteConfig.brand.shortName}</span>
            </Link>
            <h1 className="section-heading">Seguimiento de pedido</h1>
            <p className="text-[0.875rem] text-[var(--color-ink-2)]">
              Sincronización local entre pestañas en modo demo (Nivel 2). Abre /despacho en otra
              pestaña para cambiar el estado en vivo.
            </p>
          </div>

          <Link
            href="/despacho"
            target="_blank"
            className="btn-secondary w-fit"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Abrir /despacho (Demo)</span>
          </Link>
        </header>

        {loading ? (
          <p className="text-[0.9375rem] text-[var(--color-ink-2)]">Buscando orden #{decodedCode}…</p>
        ) : !order ? (
          <div className="flex flex-col items-start gap-[var(--space-md)] py-[var(--space-xl)]">
            <p className="text-[1.125rem] font-semibold text-[var(--color-ink)]">
              No encontramos la orden #{decodedCode}
            </p>
            <p className="text-[0.9375rem] text-[var(--color-ink-2)]">
              Puedes probar con las órdenes precargadas de demostración:
            </p>
            <div className="flex flex-wrap gap-[var(--space-sm)]">
              <Link href="/pedido/CAR-1001" className="btn-primary">
                Ver CAR-1001 (Delivery)
              </Link>
              <Link href="/pedido/CAR-1002" className="btn-secondary">
                Ver CAR-1002 (Listo para retirar)
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-[var(--space-xl)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            {/* Left column: 4-step live status tracker + items breakdown */}
            <div className="flex flex-col gap-[var(--space-xl)]">
              <div>
                <p className="text-[0.875rem] text-[var(--color-muted)]">Estado actual</p>
                <p
                  className={`mt-1 text-[1.75rem] font-semibold tracking-[-0.02em] ${
                    order.status === "ready_pickup" || order.status === "delivered"
                      ? "text-[var(--color-ready)]"
                      : "text-[var(--color-ink)]"
                  }`}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </p>
              </div>

              {order.status !== "cancelled" && (
                <ol className="grid grid-cols-1 gap-[var(--space-sm)] border-t border-b border-[var(--color-rule)] py-[var(--space-lg)] sm:grid-cols-4">
                  {flowSteps.map((stepStatus, idx) => {
                    const isDone = currentStepIdx >= idx;
                    const isReadyOrDone =
                      isDone && (stepStatus === "ready_pickup" || stepStatus === "delivered");
                    return (
                      <li key={stepStatus} className="flex items-start gap-2.5 sm:flex-col">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold tabular-nums ${
                            isReadyOrDone
                              ? "bg-[var(--color-ready)] text-[var(--color-accent-ink)]"
                              : isDone
                                ? "bg-[var(--color-ink)] text-[var(--color-dark-ink)]"
                                : "border border-[var(--color-rule-strong)] text-[var(--color-muted)]"
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                        </span>
                        <span
                          className={`text-[0.875rem] font-medium ${
                            isDone ? "text-[var(--color-ink)]" : "text-[var(--color-muted)]"
                          }`}
                        >
                          {ORDER_STATUS_LABELS[stepStatus]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div>
                <h2 className="text-[1.125rem] font-semibold text-[var(--color-ink)]">
                  Detalle de cortes y pesos
                </h2>
                <ul className="mt-[var(--space-sm)] divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)]">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-baseline justify-between gap-[var(--space-md)] py-[var(--space-sm)]"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{item.productName}</p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                          {item.orderMode === "budget"
                            ? `~${formatGrams(item.grams ?? 0)} (por monto)`
                            : item.orderMode === "weight"
                              ? formatGrams(item.grams ?? 0)
                              : `${item.quantity ?? 1} unidad(es)`}
                          {item.cutPreference ? ` — ${item.cutPreference}` : ""}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                        {formatUsd(item.lineTotalUsd)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right column: Micro-3D CSS Butcher Order Ticket */}
            <div className="pass-perspective">
              <div
                onMouseMove={handleTicketMove}
                onMouseLeave={resetTicketTilt}
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  backgroundImage: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, var(--pass-sheen), transparent 60%)`,
                }}
                className="panel-dark pass-3d flex flex-col gap-[var(--space-lg)] p-[var(--space-lg)] md:p-[var(--space-xl)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.8125rem] text-[var(--color-dark-muted)]">
                      Boleta digital de orden
                    </p>
                    <p className="tabular-nums mt-1 text-[1.75rem] font-semibold tracking-[-0.02em] text-[var(--color-dark-ink)]">
                      #{order.code}
                    </p>
                  </div>
                  <span className="rounded-full border border-[var(--glass-dark-divider)] px-3 py-1 text-[0.75rem] font-medium text-[var(--color-dark-ink)]">
                    {order.fulfillment === "pickup" ? "Retiro en tienda" : "Delivery"}
                  </span>
                </div>

                <dl className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-md)] text-[0.9375rem]">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--color-dark-muted)]">Cliente</dt>
                    <dd className="text-right font-medium text-[var(--color-dark-ink)]">
                      {order.customerName}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--color-dark-muted)]">Total estimado</dt>
                    <dd className="tabular-nums text-right text-[0.875rem] text-[var(--color-dark-ink)]">
                      {formatOrderTotalSummary(order.totals, bcv.rate)}
                    </dd>
                  </div>
                  {typeof order.verifiedTotalUsd === "number" && (
                    <div className="flex items-baseline justify-between gap-3 border-t border-[var(--glass-dark-divider)] pt-2">
                      <dt className="inline-flex items-center gap-1.5 font-medium text-[var(--color-dark-ink)]">
                        <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Verificado en balanza</span>
                      </dt>
                      <dd className="tabular-nums text-right font-semibold text-[var(--color-dark-ink)]">
                        {formatUsd(order.verifiedTotalUsd)}
                        {convertUsdToVes(order.verifiedTotalUsd, bcv.rate) !== null
                          ? ` (${formatVes(convertUsdToVes(order.verifiedTotalUsd, bcv.rate)!)})`
                          : ""}
                      </dd>
                    </div>
                  )}
                </dl>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Enviar resumen por WhatsApp</span>
                </a>

                <div className="flex flex-col gap-[var(--space-xs)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-md)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.875rem] font-medium text-[var(--color-dark-ink)]">
                      Pago Móvil
                    </span>
                    <button type="button" onClick={handleCopyPagoMovil} className="btn-ghost-dark">
                      <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Copiar datos</span>
                    </button>
                  </div>
                  <p className="tabular-nums text-[0.8125rem] text-[var(--color-dark-muted)]">
                    {siteConfig.payments.pagoMovil.bank} / {siteConfig.payments.pagoMovil.rif} /{" "}
                    {siteConfig.payments.pagoMovil.phone}
                  </p>
                  <p className="text-[0.8125rem] text-[var(--color-dark-ink)]">
                    {siteConfig.payments.pagoMovil.verificationNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
