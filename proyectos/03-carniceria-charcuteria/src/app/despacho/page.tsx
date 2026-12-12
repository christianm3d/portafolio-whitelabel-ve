"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast, Toaster } from "sonner";
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  ExternalLink,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { siteConfig } from "@/config/site.config";
import {
  ORDER_STATUS_LABELS,
  getFlowSteps,
  type OrderStatus,
} from "@/lib/order-state";
import { getOrderProvider, type OrderRecord } from "@/lib/orders";
import { formatUsd, type BcvRateResult } from "@/lib/pricing";
import {
  buildDailyPriceListForWhatsApp,
  buildOnTheWayAlertMessage,
  buildReadyPickupAlertMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

function getStatusPillClass(status: OrderStatus): string {
  if (status === "ready_pickup" || status === "delivered") {
    return "status-select status-select--ready";
  }
  if (status === "cancelled") {
    return "status-select status-select--cancelled";
  }
  return "status-select status-select--active";
}

export default function DespachoDemoPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [bcv, setBcv] = useState<BcvRateResult>({
    rate: null,
    updatedAt: null,
    source: null,
  });
  const [scaleDrafts, setScaleDrafts] = useState<Record<string, string>>({});

  const loadOrders = async () => {
    const provider = getOrderProvider();
    const list = await provider.listOrders();
    setOrders(list);
    setScaleDrafts((prev) => {
      const next = { ...prev };
      for (const order of list) {
        if (next[order.code] === undefined) {
          const val = order.verifiedTotalUsd ?? order.totals.totalUsd;
          next[order.code] = val.toFixed(2);
        }
      }
      return next;
    });
    setLoading(false);
  };

  useEffect(() => {
    void loadOrders();
    const provider = getOrderProvider();
    const unsub = provider.subscribe(() => {
      void loadOrders();
    });

    void fetch("/api/bcv-rate")
      .then((res) => (res.ok ? (res.json() as Promise<BcvRateResult>) : null))
      .then((data) => {
        if (data && typeof data.rate === "number" && data.rate > 0) {
          setBcv(data);
        }
      })
      .catch(() => {});

    return () => unsub();
  }, []);

  const handleStatusChange = async (code: string, status: OrderStatus) => {
    const provider = getOrderProvider();
    const parsedScale = Number(scaleDrafts[code]);
    const verifiedTotalUsd =
      Number.isFinite(parsedScale) && parsedScale > 0 ? parsedScale : undefined;
    await provider.updateOrder(code, { status, verifiedTotalUsd });
    await loadOrders();
  };

  const handleSaveScale = async (code: string) => {
    const parsedScale = Number(scaleDrafts[code]);
    if (!Number.isFinite(parsedScale) || parsedScale <= 0) {
      toast.error("Ingresa un monto de balanza válido en USD");
      return;
    }
    const provider = getOrderProvider();
    await provider.updateOrder(code, { verifiedTotalUsd: parsedScale });
    await loadOrders();
    toast.success(`Balanza guardada para #${code}`);
  };

  const handleCopyDailyPriceList = async () => {
    const text = buildDailyPriceListForWhatsApp(
      siteConfig,
      bcv.rate,
      typeof window !== "undefined" ? window.location.origin : undefined,
    );
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Lista del día copiada para Estados de WhatsApp (sin agotados)");
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  const inProgressCount = orders.filter(
    (o) => o.status === "received" || o.status === "preparing",
  ).length;
  const readyCount = orders.filter(
    (o) => o.status === "ready_pickup" || o.status === "on_the_way",
  ).length;

  return (
    <div className="min-h-[100svh] bg-[var(--color-paper)] py-[var(--space-xl)]">
      <Toaster position="top-center" richColors />
      <div className="butcher-container flex flex-col gap-[var(--space-xl)]">
        <header className="flex flex-col gap-[var(--space-md)] border-b border-[var(--color-rule)] pb-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-[var(--space-xs)]">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-1.5 text-[0.875rem] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a {siteConfig.brand.shortName}</span>
            </Link>
            <h1 className="section-heading">Despacho y balanza (Modo Demo)</h1>
            <p className="text-[0.9375rem] text-[var(--color-ink-2)]">
              Sincronización local entre pestañas con DemoOrderProvider lista para escalar a
              Supabase Realtime en Nivel 3.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-xs)]">
            <button
              type="button"
              onClick={handleCopyDailyPriceList}
              className="btn-primary min-h-11 px-4 text-[0.875rem]"
            >
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copiar Lista del Día para WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="btn-secondary min-h-11 px-4 text-[0.875rem]"
            >
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Actualizar</span>
            </button>
          </div>
        </header>

        {/* Operate typographic KPIs */}
        <dl className="grid grid-cols-2 gap-[var(--space-lg)] border-b border-[var(--color-rule)] pb-[var(--space-lg)] sm:grid-cols-3">
          <div>
            <dt className="text-[0.8125rem] text-[var(--color-muted)]">En mostrador / pesaje</dt>
            <dd className="tabular-nums mt-1 text-[2rem] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
              {inProgressCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-[var(--color-muted)]">Listos o en camino</dt>
            <dd className="tabular-nums mt-1 text-[2rem] font-semibold tracking-[-0.02em] text-[var(--color-ready)]">
              {readyCount}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-[0.8125rem] text-[var(--color-muted)]">Tasa BCV activa</dt>
            <dd className="tabular-nums mt-1 text-[1rem] font-medium text-[var(--color-ink)]">
              {typeof bcv.rate === "number" ? `Bs. ${bcv.rate.toFixed(2)}` : "Sujeta a verificación"}
            </dd>
          </div>
        </dl>

        {/* Fixed-track aligned Operate table (zero horizontal shift across statuses) */}
        <section aria-label="Cola de despacho">
          {loading ? (
            <p className="text-[0.9375rem] text-[var(--color-ink-2)]">Cargando órdenes demo…</p>
          ) : (
            <div className="border-t border-b border-[var(--color-rule)]">
              <div className="hidden border-b border-[var(--color-rule)] py-[var(--space-sm)] text-[0.8125rem] font-medium text-[var(--color-muted)] lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_8.5rem_11.5rem_13.5rem] lg:items-center lg:gap-[var(--space-md)]">
                <span>Orden y cliente</span>
                <span>Detalle y entrega</span>
                <span>Balanza ($)</span>
                <span>Estado</span>
                <span className="text-right">Aviso WhatsApp</span>
              </div>

              <div className="divide-y divide-[var(--color-rule)]">
                {orders.map((order) => {
                  const flowOptions: OrderStatus[] = [
                    ...getFlowSteps(order.fulfillment),
                    "cancelled",
                  ];
                  const verifiedUsd =
                    Number(scaleDrafts[order.code]) ||
                    order.verifiedTotalUsd ||
                    order.totals.totalUsd;

                  const alertMessage =
                    order.fulfillment === "delivery" && order.status === "on_the_way"
                      ? buildOnTheWayAlertMessage({
                          customerName: order.customerName,
                          orderCode: order.code,
                          etaMinutes: siteConfig.delivery.etaMinutes,
                          verifiedTotalUsd: verifiedUsd,
                          bcvRate: bcv.rate,
                          siteUrl: siteConfig.brand.siteUrl,
                          runtimeOrigin:
                            typeof window !== "undefined" ? window.location.origin : undefined,
                        })
                      : buildReadyPickupAlertMessage({
                          customerName: order.customerName,
                          orderCode: order.code,
                          brandName: siteConfig.brand.shortName,
                          verifiedTotalUsd: verifiedUsd,
                          bcvRate: bcv.rate,
                          pagoMovil: siteConfig.payments.pagoMovil,
                          siteUrl: siteConfig.brand.siteUrl,
                          runtimeOrigin:
                            typeof window !== "undefined" ? window.location.origin : undefined,
                        });

                  const alertHref = buildWhatsAppUrl(order.customerWhatsapp, alertMessage);
                  const isCancelled = order.status === "cancelled";

                  return (
                    <div
                      key={order.id}
                      className={`grid grid-cols-1 gap-[var(--space-md)] py-[var(--space-md)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_8.5rem_11.5rem_13.5rem] lg:items-center ${
                        isCancelled ? "opacity-60" : ""
                      }`}
                    >
                      {/* Col 1: Order & Customer */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/pedido/${encodeURIComponent(order.code)}`}
                            className="tabular-nums inline-flex items-center gap-1 text-[0.875rem] font-semibold text-[var(--color-accent)] hover:underline"
                          >
                            <span>#{order.code}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </div>
                        <p className="truncate font-semibold text-[var(--color-ink)]">
                          {order.customerName}
                        </p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                          {order.customerWhatsapp}
                        </p>
                      </div>

                      {/* Col 2: Items & Fulfillment */}
                      <div className="min-w-0">
                        <p className="truncate text-[0.875rem] font-medium text-[var(--color-ink)]">
                          {order.items.map((i) => i.productName).join(", ")}
                        </p>
                        <p className="truncate text-[0.8125rem] text-[var(--color-ink-2)]">
                          {order.fulfillment === "pickup"
                            ? "Retiro en tienda"
                            : `Delivery: ${order.deliveryZoneLabel ?? "Por confirmar"}`}
                        </p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--color-muted)]">
                          Estimado: {formatUsd(order.totals.totalUsd)}
                          {order.totals.deliveryPending ? " + delivery" : ""}
                        </p>
                      </div>

                      {/* Col 3: Verified Scale USD Input */}
                      <div className="flex items-center gap-1.5">
                        <label htmlFor={`scale-${order.code}`} className="sr-only">
                          Monto verificado en balanza USD para {order.code}
                        </label>
                        <input
                          id={`scale-${order.code}`}
                          type="number"
                          step="0.05"
                          min="1"
                          value={scaleDrafts[order.code] ?? ""}
                          onChange={(e) =>
                            setScaleDrafts((prev) => ({
                              ...prev,
                              [order.code]: e.target.value,
                            }))
                          }
                          onBlur={() => void handleSaveScale(order.code)}
                          className="field-input min-h-10 px-2.5 text-[0.875rem] tabular-nums"
                        />
                      </div>

                      {/* Col 4: Flexbox-centered Status Pill + Native Select Overlay */}
                      <div
                        className={`${getStatusPillClass(order.status)} relative flex w-full items-center justify-center gap-1.5`}
                      >
                        <span className="truncate">{ORDER_STATUS_LABELS[order.status]}</span>
                        <ChevronDown
                          className="h-3.5 w-3.5 shrink-0 opacity-75"
                          aria-hidden="true"
                        />
                        <select
                          aria-label={`Estado de orden ${order.code}`}
                          value={order.status}
                          onChange={(e) =>
                            void handleStatusChange(order.code, e.target.value as OrderStatus)
                          }
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        >
                          {flowOptions.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Col 5: Fixed-width aligned WhatsApp Alert */}
                      <div className="flex lg:justify-end">
                        {isCancelled ? (
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="btn-secondary min-h-10 w-full cursor-not-allowed px-4 text-[0.8125rem] opacity-50 lg:w-[13.5rem]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Orden cancelada</span>
                          </button>
                        ) : (
                          <a
                            href={alertHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary min-h-10 w-full px-4 text-[0.8125rem] lg:w-[13.5rem]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {order.status === "on_the_way"
                                ? "Avisar en camino"
                                : "Avisar listo y Pago Móvil"}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
