"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { GlassTiltCard } from "@/components/motion/GlassTiltCard";
import { siteConfig } from "@/config/site.config";
import {
  addDaysToDateKey,
  formatShortSpanishDate,
  formatTime12h,
  getCaracasDateParts,
  getDayOfWeekFromDateKey,
  type TimeSlot,
} from "@/lib/availability";
import { getBookingProvider, type BookingRecord } from "@/lib/booking";
import { buildGoogleCalendarUrl, generateAppointmentIcs } from "@/lib/ics";
import {
  BCV_UNAVAILABLE_LABEL,
  convertUsdToVes,
  formatPriceSummary,
  formatUsd,
  formatVes,
  type BcvRateResult,
} from "@/lib/pricing";
import {
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
} from "@/lib/whatsapp";

const bookingFormSchema = z.object({
  patientName: z
    .string()
    .trim()
    .min(3, "Ingresa tu nombre y apellido (mínimo 3 caracteres)."),
  patientWhatsapp: z
    .string()
    .trim()
    .refine(
      (value) => isValidVenezuelanMobile(value),
      "Ingresa un número móvil venezolano válido (0412, 0414, 0416, 0422, 0424 o 0426).",
    ),
  paymentMethod: z.string().min(1, "Selecciona un método de pago."),
  notes: z.string().max(240, "Máximo 240 caracteres.").optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

interface BookingSectionProps {
  selectedServiceId: string;
  onSelectService: (serviceId: string) => void;
  bcv: BcvRateResult;
}

function getUpcomingOpenDates(count = 8): string[] {
  const today = getCaracasDateParts(new Date()).dateKey;
  const dates: string[] = [];
  for (let offset = 0; offset <= 21 && dates.length < count; offset += 1) {
    const candidate = addDaysToDateKey(today, offset);
    const dayOfWeek = getDayOfWeekFromDateKey(candidate);
    if (siteConfig.schedule.weeklyHours[dayOfWeek]) {
      dates.push(candidate);
    }
  }
  return dates;
}

export function BookingSection({
  selectedServiceId,
  onSelectService,
  bcv,
}: BookingSectionProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [specialistId, setSpecialistId] = useState<string>(siteConfig.team[0]?.id ?? "any");
  const upcomingDates = useMemo(() => getUpcomingOpenDates(8), []);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(upcomingDates[0] ?? "");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedService =
    siteConfig.services.find((s) => s.id === selectedServiceId) ?? siteConfig.services[0]!;

  const selectedSpecialist =
    siteConfig.team.find((t) => t.id === specialistId) ?? siteConfig.team[0];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      patientName: "",
      patientWhatsapp: "",
      paymentMethod: siteConfig.payments.methods[0] ?? "Pago Móvil (Tasa BCV)",
      notes: "",
    },
  });

  const watchedPaymentMethod = watch("paymentMethod");

  useEffect(() => {
    if (!selectedDateKey) return;
    let active = true;
    setLoadingSlots(true);

    const provider = getBookingProvider();
    void provider
      .getAvailableSlots(
        selectedDateKey,
        selectedService.durationMin,
        specialistId === "any" ? undefined : specialistId,
      )
      .then((available) => {
        if (!active) return;
        setSlots(available);
        setSelectedTime((prev) =>
          available.some((slot) => slot.startTime === prev)
            ? prev
            : (available[0]?.startTime ?? ""),
        );
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDateKey, selectedService.durationMin, specialistId, confirmedBooking]);

  const vesEquivalent = convertUsdToVes(selectedService.priceUsd, bcv.rate);
  const priceSummary = formatPriceSummary(selectedService.priceUsd, bcv.rate, {
    isStartingPrice: selectedService.isStartingPrice,
  });

  const handleCopyPagoMovil = async () => {
    const pm = siteConfig.payments.pagoMovil;
    const vesLine =
      vesEquivalent !== null
        ? `Monto aprox.: ${formatVes(vesEquivalent)} (Tasa BCV)`
        : BCV_UNAVAILABLE_LABEL;

    const text = [
      `Banco: ${pm.bank}`,
      `RIF: ${pm.rif}`,
      `Teléfono: ${pm.phone}`,
      vesLine,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast.success("Datos de Pago Móvil copiados");
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  const onSubmit = async (values: BookingFormValues) => {
    if (!selectedDateKey || !selectedTime) {
      setSubmitError("Selecciona una fecha y un bloque horario disponible.");
      setStep(2);
      return;
    }

    setSubmitError(null);
    try {
      const provider = getBookingProvider();
      const record = await provider.createBooking({
        serviceId: selectedService.id,
        specialistId: specialistId === "any" ? (siteConfig.team[0]?.id ?? "any") : specialistId,
        dateKey: selectedDateKey,
        startTime: selectedTime,
        patientName: values.patientName,
        patientWhatsapp: values.patientWhatsapp,
        paymentMethod: values.paymentMethod,
        notes: values.notes,
      });
      setConfirmedBooking(record);
      toast.success(`Cita ${record.bookingCode} reservada en modo demo`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo completar la reserva.";
      setSubmitError(message);
    }
  };

  const handleDownloadIcs = (booking: BookingRecord) => {
    const icsContent = generateAppointmentIcs({
      bookingCode: booking.bookingCode,
      serviceName: booking.serviceName,
      brandName: siteConfig.brand.name,
      specialistName: booking.specialistName,
      landmark: siteConfig.brand.landmark,
      dateKey: booking.dateKey,
      startTime: booking.startTime,
      durationMin: booking.durationMin,
      phoneDisplay: siteConfig.contact.phoneDisplay,
    });

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${booking.bookingCode.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleResetBooking = () => {
    setConfirmedBooking(null);
    setStep(1);
    setSubmitError(null);
    reset();
  };

  const confirmedWhatsAppHref = confirmedBooking
    ? buildWhatsAppUrl(
        siteConfig.contact.whatsappNumber,
        buildBookingWhatsAppMessage({
          bookingCode: confirmedBooking.bookingCode,
          patientName: confirmedBooking.patientName,
          serviceName: confirmedBooking.serviceName,
          priceSummary: formatPriceSummary(confirmedBooking.priceUsd, bcv.rate),
          specialistName: confirmedBooking.specialistName,
          dateFormatted: formatShortSpanishDate(confirmedBooking.dateKey),
          timeFormatted: formatTime12h(confirmedBooking.startTime),
          paymentMethod: confirmedBooking.paymentMethod,
        }),
      )
    : "#";

  const confirmedGoogleCalHref = confirmedBooking
    ? buildGoogleCalendarUrl({
        bookingCode: confirmedBooking.bookingCode,
        serviceName: confirmedBooking.serviceName,
        brandName: siteConfig.brand.name,
        specialistName: confirmedBooking.specialistName,
        landmark: siteConfig.brand.landmark,
        dateKey: confirmedBooking.dateKey,
        startTime: confirmedBooking.startTime,
        durationMin: confirmedBooking.durationMin,
        phoneDisplay: siteConfig.contact.phoneDisplay,
      })
    : "#";

  return (
    <section
      id="agendar"
      className="py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="aura-container">
        <div className="flex max-w-[46ch] flex-col gap-[var(--space-sm)]">
          <h2 className="section-heading">Reserva tu cupo en tres pasos</h2>
          <p className="section-lead">
            Horarios calculados en hora de Caracas sin solapamientos. Recibe tu pase digital,
            recordatorio de calendario y resumen para WhatsApp.
          </p>
        </div>

        <div className="mt-[var(--space-xl)] grid grid-cols-1 items-start gap-[var(--space-xl)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {/* Left column: 3-step Booking Form */}
          <div className="surface-card p-[var(--space-lg)] md:p-[var(--space-xl)]">
            {confirmedBooking ? (
              <div className="flex flex-col gap-[var(--space-lg)]">
                <div className="flex items-start gap-[var(--space-sm)]">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="card-title">Cita apartada en agenda demo</h3>
                    <p className="mt-1 text-[0.9375rem] text-[var(--ink-secondary)]">
                      Envía tu resumen por WhatsApp para confirmación final y guarda el recordatorio
                      automático en tu calendario.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
                  <a
                    href={confirmedWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Confirmar por WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownloadIcs(confirmedBooking)}
                    className="btn-secondary"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Descargar .ics</span>
                  </button>
                  <a
                    href={confirmedGoogleCalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Google Calendar</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)] text-[0.875rem]">
                  <button
                    type="button"
                    onClick={handleResetBooking}
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Agendar otra cita</span>
                  </button>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-primary)] hover:underline"
                  >
                    <span>Probar recordatorio en /admin (Demo)</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-[var(--space-lg)]">
                {/* Stepper Navigation */}
                <ol
                  aria-label="Pasos de reserva"
                  className="grid grid-cols-3 gap-[var(--space-xs)] border-b border-[var(--border-hairline)] pb-[var(--space-md)]"
                >
                  {[
                    { num: 1 as const, label: "Servicio" },
                    { num: 2 as const, label: "Fecha y hora" },
                    { num: 3 as const, label: "Tus datos" },
                  ].map((item) => {
                    const isCurrent = step === item.num;
                    const isCompleted = step > item.num;
                    return (
                      <li key={item.num}>
                        <button
                          type="button"
                          onClick={() => setStep(item.num)}
                          className={`step-tab w-full ${
                            isCurrent ? "step-tab--active" : isCompleted ? "step-tab--done" : ""
                          }`}
                        >
                          {isCurrent && (
                            <motion.span
                              layoutId="clinic-booking-step-pill"
                              transition={{ type: "spring", duration: 0.34, bounce: 0.14 }}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-[var(--radius-inner)] bg-[var(--brand-primary-tint)]"
                            />
                          )}
                          <span className="relative z-10 tabular-nums font-semibold">
                            {item.num}.
                          </span>
                          <span className="relative z-10 truncate">{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <AnimatePresence mode="wait" initial={false}>
                  {step === 1 && (
                    <motion.div
                      key="booking-step-1"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="flex flex-col gap-[var(--space-lg)]"
                    >
                      <fieldset className="flex flex-col gap-[var(--space-sm)]">
                        <legend className="text-[0.9375rem] font-semibold text-[var(--ink-primary)]">
                          Elige el tratamiento
                        </legend>
                        <div className="grid grid-cols-1 gap-[var(--space-xs)] sm:grid-cols-2">
                          {siteConfig.services.map((service) => {
                            const active = service.id === selectedService.id;
                            return (
                              <button
                                key={service.id}
                                type="button"
                                onClick={() => onSelectService(service.id)}
                                aria-pressed={active}
                                className={`choice-row text-left ${active ? "choice-row--active" : ""}`}
                              >
                                <span className="truncate font-medium text-[var(--ink-primary)]">
                                  {service.name}
                                </span>
                                <span className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
                                  {formatUsd(service.priceUsd, {
                                    isStartingPrice: service.isStartingPrice,
                                  })}{" "}
                                  ({service.durationMin} min)
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                    <fieldset className="flex flex-col gap-[var(--space-sm)]">
                      <legend className="text-[0.9375rem] font-semibold text-[var(--ink-primary)]">
                        Preferencia de especialista
                      </legend>
                      <div className="grid grid-cols-1 gap-[var(--space-xs)] sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setSpecialistId("any")}
                          aria-pressed={specialistId === "any"}
                          className={`choice-row text-left ${specialistId === "any" ? "choice-row--active" : ""}`}
                        >
                          <span className="font-medium text-[var(--ink-primary)]">
                            Cualquier disponible
                          </span>
                          <span className="text-[0.8125rem] text-[var(--ink-secondary)]">
                            Primer cupo libre
                          </span>
                        </button>
                        {siteConfig.team.map((member) => {
                          const active = specialistId === member.id;
                          return (
                            <button
                              key={member.id}
                              type="button"
                              onClick={() => setSpecialistId(member.id)}
                              aria-pressed={active}
                              className={`choice-row text-left ${active ? "choice-row--active" : ""}`}
                            >
                              <span className="font-medium text-[var(--ink-primary)]">
                                {member.name}
                              </span>
                              <span className="truncate text-[0.8125rem] text-[var(--ink-secondary)]">
                                {member.role}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="btn-primary"
                        >
                          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Elegir fecha y hora</span>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="booking-step-2"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="flex flex-col gap-[var(--space-lg)]"
                    >
                    <fieldset className="flex flex-col gap-[var(--space-sm)]">
                      <legend className="text-[0.9375rem] font-semibold text-[var(--ink-primary)]">
                        Selecciona el día
                      </legend>
                      <div className="grid grid-cols-2 gap-[var(--space-xs)] sm:grid-cols-4">
                        {upcomingDates.map((dateKey) => {
                          const active = dateKey === selectedDateKey;
                          return (
                            <button
                              key={dateKey}
                              type="button"
                              onClick={() => setSelectedDateKey(dateKey)}
                              aria-pressed={active}
                              className={`slot-btn tabular-nums ${active ? "slot-btn--active" : ""}`}
                            >
                              {formatShortSpanishDate(dateKey)}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset className="flex flex-col gap-[var(--space-sm)]">
                      <legend className="text-[0.9375rem] font-semibold text-[var(--ink-primary)]">
                        Bloques libres ({selectedService.durationMin} min)
                      </legend>
                      {loadingSlots ? (
                        <p className="text-[0.875rem] text-[var(--ink-secondary)]">
                          Verificando bloques disponibles…
                        </p>
                      ) : slots.length === 0 ? (
                        <p className="text-[0.875rem] text-[var(--ink-secondary)]">
                          No quedan cupos para este día. Selecciona otra fecha disponible.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-[var(--space-xs)] sm:grid-cols-4">
                          {slots.map((slot) => {
                            const active = slot.startTime === selectedTime;
                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                onClick={() => setSelectedTime(slot.startTime)}
                                aria-pressed={active}
                                className={`slot-btn tabular-nums ${active ? "slot-btn--active" : ""}`}
                              >
                                {slot.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </fieldset>

                    <div className="flex items-center justify-between gap-[var(--space-sm)]">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="btn-secondary"
                      >
                        Volver
                      </button>
                      <button
                        type="button"
                        disabled={!selectedTime}
                        onClick={() => setStep(3)}
                        className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Continuar a tus datos</span>
                      </button>
                    </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="booking-step-3"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="flex flex-col gap-[var(--space-md)]"
                    >
                    <div className="grid grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="patientName"
                          className="text-[0.875rem] font-medium text-[var(--ink-primary)]"
                        >
                          Nombre y apellido
                        </label>
                        <input
                          id="patientName"
                          type="text"
                          autoComplete="name"
                          placeholder="Ej. María González"
                          className="field-input"
                          {...register("patientName")}
                        />
                        {errors.patientName && (
                          <p role="alert" className="text-[0.8125rem] text-[var(--brand-accent-text)]">
                            {errors.patientName.message}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="patientWhatsapp"
                          className="text-[0.875rem] font-medium text-[var(--ink-primary)]"
                        >
                          Teléfono WhatsApp
                        </label>
                        <input
                          id="patientWhatsapp"
                          type="tel"
                          autoComplete="tel"
                          placeholder="0412 / 0422 / 0414..."
                          className="field-input tabular-nums"
                          {...register("patientWhatsapp")}
                        />
                        {errors.patientWhatsapp && (
                          <p role="alert" className="text-[0.8125rem] text-[var(--brand-accent-text)]">
                            {errors.patientWhatsapp.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="paymentMethod"
                        className="text-[0.875rem] font-medium text-[var(--ink-primary)]"
                      >
                        Método de pago previsto
                      </label>
                      <select
                        id="paymentMethod"
                        className="field-input"
                        {...register("paymentMethod")}
                      >
                        {siteConfig.payments.methods.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="notes"
                        className="text-[0.875rem] font-medium text-[var(--ink-primary)]"
                      >
                        Motivo o nota breve (opcional)
                      </label>
                      <textarea
                        id="notes"
                        rows={2}
                        placeholder="Ej. Sensibilidad al frío o primera visita"
                        className="field-input min-h-20 py-3"
                        {...register("notes")}
                      />
                    </div>

                    {submitError && (
                      <p role="alert" className="text-[0.875rem] font-medium text-[var(--brand-accent-text)]">
                        {submitError}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-[var(--space-sm)] pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="btn-secondary"
                      >
                        Volver
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !selectedTime}
                        className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{isSubmitting ? "Reservando..." : "Generar pase de cita"}</span>
                      </button>
                    </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            )}
          </div>

          {/* Right column: Live Dusk Summary OR Micro-3D Digital Appointment Pass with Diagonal Crystal Sheen */}
          <GlassTiltCard
            active
            className="panel-dark flex flex-col gap-[var(--space-lg)] p-[var(--space-lg)] md:p-[var(--space-xl)]"
          >
              <div className="flex items-start justify-between gap-[var(--space-sm)]">
                <div>
                  <p className="text-[0.8125rem] text-[var(--ink-on-dark-muted)]">
                    {confirmedBooking ? "Pase digital de cita" : "Resumen de tu solicitud"}
                  </p>
                  <h3 className="mt-1 text-[1.375rem] font-semibold tracking-[-0.02em] text-[var(--ink-on-dark)]">
                    {confirmedBooking ? confirmedBooking.bookingCode : selectedService.name}
                  </h3>
                </div>
                <span className="tabular-nums rounded-full border border-[var(--glass-dark-divider)] px-3 py-1 text-[0.8125rem] font-medium text-[var(--ink-on-dark)]">
                  {confirmedBooking
                    ? `${confirmedBooking.durationMin} min`
                    : `${selectedService.durationMin} min`}
                </span>
              </div>

              <dl className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-md)] text-[0.9375rem]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--ink-on-dark-muted)]">Tratamiento</dt>
                  <dd className="text-right font-medium text-[var(--ink-on-dark)]">
                    {confirmedBooking ? confirmedBooking.serviceName : selectedService.name}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--ink-on-dark-muted)]">Especialista</dt>
                  <dd className="text-right font-medium text-[var(--ink-on-dark)]">
                    {confirmedBooking
                      ? confirmedBooking.specialistName
                      : specialistId === "any"
                        ? "Primer especialista libre"
                        : (selectedSpecialist?.name ?? "Especialista de turno")}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--ink-on-dark-muted)]">Fecha y hora</dt>
                  <dd className="tabular-nums text-right font-medium text-[var(--ink-on-dark)]">
                    {confirmedBooking
                      ? `${formatShortSpanishDate(confirmedBooking.dateKey)}, ${formatTime12h(confirmedBooking.startTime)}`
                      : selectedDateKey && selectedTime
                        ? `${formatShortSpanishDate(selectedDateKey)}, ${formatTime12h(selectedTime)}`
                        : "Por seleccionar"}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--ink-on-dark-muted)]">Tarifa estimada</dt>
                  <dd className="tabular-nums text-right font-semibold text-[var(--ink-on-dark)]">
                    {confirmedBooking
                      ? formatPriceSummary(confirmedBooking.priceUsd, bcv.rate)
                      : priceSummary}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[var(--ink-on-dark-muted)]">Pago previsto</dt>
                  <dd className="text-right text-[var(--ink-on-dark)]">
                    {confirmedBooking ? confirmedBooking.paymentMethod : watchedPaymentMethod}
                  </dd>
                </div>
              </dl>

              {/* Pago Movil 1-Click Block separated by hairline (no nested card) */}
              <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-md)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.875rem] font-semibold text-[var(--ink-on-dark)]">
                    Datos de Pago Móvil
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPagoMovil}
                    className="btn-ghost-dark"
                  >
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Copiar datos</span>
                  </button>
                </div>
                <p className="tabular-nums text-[0.8125rem] leading-relaxed text-[var(--ink-on-dark-muted)]">
                  {siteConfig.payments.pagoMovil.bank} / {siteConfig.payments.pagoMovil.rif} /{" "}
                  {siteConfig.payments.pagoMovil.phone}
                </p>
                <p className="text-[0.8125rem] text-[var(--ink-on-dark-muted)]">
                  {siteConfig.payments.pagoMovil.verificationNote}
                </p>
              </div>

              <div className="flex items-center gap-[var(--space-xs)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-sm)] text-[0.8125rem] text-[var(--ink-on-dark-muted)]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Zona horaria activa: Caracas (UTC-4)</span>
              </div>
          </GlassTiltCard>
        </div>
      </div>
    </section>
  );
}
