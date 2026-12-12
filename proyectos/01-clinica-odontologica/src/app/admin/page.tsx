"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, MessageCircle, RefreshCw } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { formatShortSpanishDate, formatTime12h } from "@/lib/availability";
import {
  getBookingProvider,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/booking";
import {
  buildAdminReminderWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

type StatusFilter = "all" | BookingStatus;

const FILTER_LABELS: Record<StatusFilter, string> = {
  all: "Todas",
  confirmed: "Confirmadas",
  pending: "Pendientes",
  cancelled: "Canceladas",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: "Confirmada",
  pending: "Pendiente",
  cancelled: "Cancelada",
};

const STATUS_SELECT_CLASS: Record<BookingStatus, string> = {
  confirmed: "status-select status-select--confirmed",
  pending: "status-select status-select--pending",
  cancelled: "status-select status-select--cancelled",
};

export default function AdminDemoPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    const provider = getBookingProvider();
    const list = await provider.listBookings();
    setBookings(list);
    setLoading(false);
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    const provider = getBookingProvider();
    await provider.updateBookingStatus(id, status);
    await loadBookings();
  };

  const activeCount = bookings.filter((b) => b.status !== "cancelled").length;
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const visibleBookings =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="min-h-[100svh] bg-[var(--surface-base)] py-[var(--space-xl)]">
      <div className="aura-container flex flex-col gap-[var(--space-xl)]">
        <header className="flex flex-col gap-[var(--space-md)] border-b border-[var(--border-hairline)] pb-[var(--space-lg)] md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-[var(--space-xs)]">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-1.5 text-[0.875rem] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a {siteConfig.brand.name}</span>
            </Link>
            <h1 className="section-heading">Agenda y recordatorios (Modo Demo)</h1>
            <p className="text-[0.9375rem] text-[var(--ink-secondary)]">
              Cola local en DemoBookingProvider lista para escalar a Supabase en Nivel 3.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadBookings()}
            className="btn-secondary w-fit"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Actualizar lista</span>
          </button>
        </header>

        {/* Compact Operate KPIs (typographic, zero nested cards) */}
        <dl className="grid grid-cols-2 gap-[var(--space-lg)] border-b border-[var(--border-hairline)] pb-[var(--space-lg)] sm:grid-cols-3">
          <div>
            <dt className="text-[0.8125rem] text-[var(--ink-secondary)]">Citas activas</dt>
            <dd className="tabular-nums mt-1 text-[2rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              {activeCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-[var(--ink-secondary)]">Por confirmar</dt>
            <dd className="tabular-nums mt-1 text-[2rem] font-semibold tracking-[-0.02em] text-[var(--brand-accent-text)]">
              {pendingCount}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-[0.8125rem] text-[var(--ink-secondary)]">Proveedor activo</dt>
            <dd className="mt-1 text-[1rem] font-medium text-[var(--ink-primary)]">
              DemoBookingProvider (Nivel 2)
            </dd>
          </div>
        </dl>

        {/* Status filter pills */}
        <div
          role="tablist"
          aria-label="Filtrar citas por estado"
          className="flex flex-wrap items-center gap-[var(--space-xs)]"
        >
          {(Object.keys(FILTER_LABELS) as StatusFilter[]).map((key) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`filter-pill ${active ? "filter-pill--active" : ""}`}
              >
                {FILTER_LABELS[key]}
              </button>
            );
          })}
        </div>

        {/* Fixed-track aligned table (zero horizontal jump between rows) */}
        <section aria-label="Listado de citas">
          {loading ? (
            <p className="text-[0.9375rem] text-[var(--ink-secondary)]">Cargando citas demo…</p>
          ) : visibleBookings.length === 0 ? (
            <p className="text-[0.9375rem] text-[var(--ink-secondary)]">
              No hay citas en este estado. Puedes cambiar el filtro o agendar una nueva desde la
              página principal.
            </p>
          ) : (
            <div className="border-t border-b border-[var(--border-hairline)]">
              {/* Desktop aligned column headers */}
              <div className="hidden border-b border-[var(--border-hairline)] py-[var(--space-sm)] text-[0.8125rem] font-medium text-[var(--ink-secondary)] lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.45fr)_minmax(0,1fr)_9.5rem_13.5rem] lg:items-center lg:gap-[var(--space-md)]">
                <span>Paciente</span>
                <span>Tratamiento</span>
                <span>Fecha y hora</span>
                <span>Estado</span>
                <span className="text-right">Recordatorio</span>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {visibleBookings.map((booking) => {
                  const isCancelled = booking.status === "cancelled";
                  const reminderHref = buildWhatsAppUrl(
                    booking.patientWhatsapp,
                    buildAdminReminderWhatsAppMessage({
                      patientName: booking.patientName,
                      brandName: siteConfig.brand.name,
                      dateFormatted: formatShortSpanishDate(booking.dateKey),
                      timeFormatted: formatTime12h(booking.startTime),
                      serviceName: booking.serviceName,
                      landmark: siteConfig.brand.landmark,
                    }),
                  );

                  return (
                    <div
                      key={booking.id}
                      className={`grid grid-cols-1 gap-[var(--space-md)] py-[var(--space-md)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.45fr)_minmax(0,1fr)_9.5rem_13.5rem] lg:items-center ${
                        isCancelled ? "opacity-65" : ""
                      }`}
                    >
                      {/* Col 1: Patient */}
                      <div className="min-w-0">
                        <p className="tabular-nums text-[0.8125rem] font-semibold text-[var(--brand-primary)]">
                          {booking.bookingCode}
                        </p>
                        <p className="truncate font-semibold text-[var(--ink-primary)]">
                          {booking.patientName}
                        </p>
                        <p className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
                          {booking.patientWhatsapp}
                        </p>
                      </div>

                      {/* Col 2: Service */}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--ink-primary)]">
                          {booking.serviceName}
                        </p>
                        <p className="truncate text-[0.8125rem] text-[var(--ink-secondary)]">
                          {booking.specialistName}
                        </p>
                        <p className="tabular-nums truncate text-[0.8125rem] text-[var(--ink-secondary)]">
                          ${booking.priceUsd} ({booking.paymentMethod})
                        </p>
                      </div>

                      {/* Col 3: Date & Time */}
                      <div className="min-w-0">
                        <p className="tabular-nums font-medium text-[var(--ink-primary)]">
                          {formatShortSpanishDate(booking.dateKey)}
                        </p>
                        <p className="tabular-nums text-[0.875rem] text-[var(--ink-secondary)]">
                          {formatTime12h(booking.startTime)} ({booking.durationMin} min)
                        </p>
                      </div>

                      {/* Col 4: Inline Status Control (100% centered flexbox pill + native select overlay) */}
                      <div
                        className={`${STATUS_SELECT_CLASS[booking.status]} relative flex w-full items-center justify-center gap-1.5`}
                      >
                        <span>{STATUS_LABELS[booking.status]}</span>
                        <ChevronDown
                          className="h-3.5 w-3.5 shrink-0 opacity-75"
                          aria-hidden="true"
                        />
                        <select
                          id={`status-${booking.id}`}
                          aria-label={`Estado de la cita ${booking.bookingCode}`}
                          value={booking.status}
                          onChange={(e) =>
                            void handleStatusChange(booking.id, e.target.value as BookingStatus)
                          }
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        >
                          <option value="confirmed">Confirmada</option>
                          <option value="pending">Pendiente</option>
                          <option value="cancelled">Cancelada</option>
                        </select>
                      </div>

                      {/* Col 5: Single fixed-width aligned primary action */}
                      <div className="flex lg:justify-end">
                        {isCancelled ? (
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="btn-secondary min-h-10 w-full cursor-not-allowed px-4 text-[0.8125rem] opacity-50 lg:w-[13.5rem]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Cita cancelada</span>
                          </button>
                        ) : (
                          <a
                            href={reminderHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary min-h-10 w-full px-4 text-[0.8125rem] lg:w-[13.5rem]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Recordatorio WhatsApp</span>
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
