"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { EditorialSelect } from "@/components/EditorialSelect";
import { NailShapeIcon } from "@/components/NailShapeIcon";
import { GlassTiltCard } from "@/components/motion/GlassTiltCard";
import {
  resolveLookbookForPalette,
  siteConfig,
  type LookbookItem,
  type NailLength,
  type NailShape,
} from "@/config/site.config";
import type { AtelierPaletteId } from "@/lib/palette";
import { calculateQuoteDurationMin, formatDurationEs } from "@/lib/duration";
import {
  BCV_UNAVAILABLE_LABEL,
  calculateLengthDeltaUsd,
  calculateQuote,
  formatPriceSummary,
  formatUsd,
  formatVes,
  getEffectiveAddonPriceUsd,
  type BcvRateResult,
} from "@/lib/pricing";
import {
  buildLookbookBookingMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
} from "@/lib/whatsapp";

const DAYS_OPTIONS = ["Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const quoteFormSchema = z.object({
  clientName: z.string().trim().min(3, "Ingresa tu nombre (mínimo 3 caracteres)."),
  clientWhatsapp: z
    .string()
    .trim()
    .refine(
      (val) => isValidVenezuelanMobile(val),
      "Ingresa un número móvil venezolano válido (0412, 0414, 0416, 0422, 0424 o 0426).",
    ),
  preferredDay: z.string().min(1),
  preferredTurn: z.string().min(1),
  referenceUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val) || /^pin\.it\/.+/i.test(val),
      "Pega un enlace válido (ej. https://pin.it/... o link de Instagram).",
    ),
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

interface ConfirmedPreBooking {
  code: string;
  clientName: string;
  preferredDay: string;
  preferredTurn: string;
  whatsappHref: string;
}

interface QuoteBuilderSectionProps {
  selectedDesign: LookbookItem | null;
  onSelectDesign: (design: LookbookItem | null) => void;
  bcv: BcvRateResult;
  palette: AtelierPaletteId;
}

export function QuoteBuilderSection({
  selectedDesign,
  onSelectDesign,
  bcv,
  palette,
}: QuoteBuilderSectionProps) {
  const activeDesign = useMemo(
    () => (selectedDesign ? resolveLookbookForPalette(selectedDesign, palette) : null),
    [selectedDesign, palette],
  );
  const heroFallbackImage =
    siteConfig.brand.heroImagesByPalette[palette] ?? siteConfig.brand.heroImage;
  const [baseServiceId, setBaseServiceId] = useState<string>(siteConfig.baseServices[1]!.id);
  const [selectedLength, setSelectedLength] = useState<NailLength>(
    selectedDesign?.lengthIncluded ?? "S",
  );
  const [selectedShape, setSelectedShape] = useState<NailShape>("almendrada");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [nailArtCount, setNailArtCount] = useState<number>(2);
  const [confirmed, setConfirmed] = useState<ConfirmedPreBooking | null>(null);

  useEffect(() => {
    if (selectedDesign) {
      setSelectedLength(selectedDesign.lengthIncluded);
      setConfirmed(null);
    }
  }, [selectedDesign]);

  const activeBaseService = useMemo(
    () =>
      siteConfig.baseServices.find((s) => s.id === baseServiceId) ?? siteConfig.baseServices[0]!,
    [baseServiceId],
  );

  const includedAddonIds = selectedDesign?.includedAddonIds ?? [];
  const includedLength: NailLength = selectedDesign ? selectedDesign.lengthIncluded : "S";

  const quote = useMemo(
    () =>
      calculateQuote(
        {
          design: selectedDesign,
          baseService: selectedDesign ? null : activeBaseService,
          selectedLength,
          selectedAddonIds,
          nailArtCount,
        },
        siteConfig,
        bcv.rate,
      ),
    [selectedDesign, activeBaseService, selectedLength, selectedAddonIds, nailArtCount, bcv.rate],
  );

  const durationMin = useMemo(
    () =>
      calculateQuoteDurationMin(
        {
          design: selectedDesign,
          baseService: selectedDesign ? null : activeBaseService,
          selectedLength,
          selectedAddonIds,
          nailArtCount,
        },
        siteConfig,
      ),
    [selectedDesign, activeBaseService, selectedLength, selectedAddonIds, nailArtCount],
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      clientName: "",
      clientWhatsapp: "",
      preferredDay: DAYS_OPTIONS[2] ?? "Jueves",
      preferredTurn: siteConfig.schedule.turns[1]?.label ?? "Tarde",
      referenceUrl: "",
    },
  });

  const preferredDayValue = watch("preferredDay");
  const preferredTurnValue = watch("preferredTurn");

  const daySelectOptions = useMemo(
    () => DAYS_OPTIONS.map((day) => ({ value: day, label: day })),
    [],
  );

  const turnSelectOptions = useMemo(
    () =>
      siteConfig.schedule.turns.map((turn) => {
        const match = turn.label.match(/^([^(]+)\s*\(([^)]+)\)$/);
        return match
          ? { value: turn.label, label: match[1]!.trim(), subtitle: match[2]!.trim() }
          : { value: turn.label, label: turn.label };
      }),
    [],
  );

  const toggleAddon = (addonId: string) => {
    if (includedAddonIds.includes(addonId)) return;
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId],
    );
  };

  const techniqueLabel = selectedDesign
    ? (siteConfig.baseServices.find((s) => s.id === selectedDesign.technique)?.name ??
      selectedDesign.technique)
    : activeBaseService.name;

  const shapeLabel =
    siteConfig.shapes.find((s) => s.id === selectedShape)?.label ?? "Almendrada";

  const addonsSummaryText = useMemo(() => {
    const parts: string[] = [];
    for (const id of includedAddonIds) {
      const addon = siteConfig.addons.find((a) => a.id === id);
      if (addon) parts.push(`${addon.label} (Incluido $0)`);
    }
    for (const id of selectedAddonIds) {
      if (includedAddonIds.includes(id)) continue;
      const addon = siteConfig.addons.find((a) => a.id === id);
      if (!addon) continue;
      const price = getEffectiveAddonPriceUsd(addon, includedAddonIds, nailArtCount);
      const suffix = addon.perNail ? ` x${nailArtCount}` : "";
      parts.push(`${addon.label}${suffix} (+${formatUsd(price)})`);
    }
    return parts.length > 0 ? parts.join(", ") : "Sin extras adicionales";
  }, [includedAddonIds, selectedAddonIds, nailArtCount]);

  const handleCopyPagoMovil = async () => {
    const pm = siteConfig.payments.pagoMovil;
    const depositLine =
      quote.depositVes !== null
        ? `Abono: ${formatUsd(quote.depositUsd)} (${formatVes(quote.depositVes)} BCV)`
        : `Abono: ${formatUsd(quote.depositUsd)} (${BCV_UNAVAILABLE_LABEL})`;

    const text = [
      `Banco: ${pm.bank}`,
      `Cédula: ${pm.idDocument}`,
      `Teléfono: ${pm.phone}`,
      depositLine,
      pm.verificationNote,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast.success("Datos de Pago Móvil copiados");
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  const onSubmit = (values: QuoteFormValues) => {
    const message = buildLookbookBookingMessage({
      design: activeDesign,
      techniqueLabel,
      lengthLabel: siteConfig.lengthSurcharges[selectedLength].label,
      shapeLabel,
      addonsSummary: addonsSummaryText,
      totalSummary: formatPriceSummary(quote.totalUsd, bcv.rate),
      durationFormatted: formatDurationEs(durationMin),
      depositSummary: formatPriceSummary(quote.depositUsd, bcv.rate),
      preferredDay: values.preferredDay,
      preferredTurn: values.preferredTurn,
      clientName: values.clientName,
      referenceUrl: values.referenceUrl,
      siteUrl: siteConfig.brand.siteUrl,
      runtimeOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
    });

    const whatsappHref = buildWhatsAppUrl(siteConfig.contact.whatsappNumber, message);
    const code = `NUDE-${String(Math.floor(1000 + Math.random() * 8999))}`;

    setConfirmed({
      code,
      clientName: values.clientName,
      preferredDay: values.preferredDay,
      preferredTurn: values.preferredTurn,
      whatsappHref,
    });
    toast.success("Pase de pre-reserva listo para enviar por WhatsApp");
  };

  return (
    <section
      id="cotizar"
      className="band-cream py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="atelier-container">
        <div className="flex max-w-[48ch] flex-col gap-[var(--space-sm)]">
          <h2 className="section-heading text-[var(--color-ink)]">
            <span className="mr-3 tabular-nums text-[var(--color-accent)]">03</span>
            Cotiza tu set real antes de apartar
          </h2>
          <p className="section-lead text-[var(--color-ink-2)]">
            Calcula en vivo el monto exacto con largo, forma y retiro, más el tiempo en estudio y
            el abono para reservar tu cupo.
          </p>
        </div>

        <div className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-xl)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {/* Left column: Flat open configurator (zero nested cards) */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-[var(--space-xl)] border-t border-[var(--color-rule)] pt-[var(--space-lg)]"
          >
            {/* 1. Design or Base Technique */}
            <div className="flex flex-col gap-[var(--space-sm)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[1rem] font-semibold text-[var(--color-ink)]">
                  1. Diseño o técnica base
                </h3>
                {selectedDesign && (
                  <button
                    type="button"
                    onClick={() => onSelectDesign(null)}
                    className="text-[0.8125rem] font-medium text-[var(--color-accent)] hover:underline"
                  >
                    Cambiar a técnica libre
                  </button>
                )}
              </div>

              {activeDesign ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-inner)] border border-[var(--color-accent)] bg-[var(--color-accent-tint)] px-[var(--space-md)] py-[var(--space-sm)]">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">
                      #{activeDesign.code} ({activeDesign.title})
                    </p>
                    <p className="text-[0.8125rem] text-[var(--color-ink-2)]">
                      {techniqueLabel}, largo base incluido:{" "}
                      {siteConfig.lengthSurcharges[activeDesign.lengthIncluded].label}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                    {formatUsd(activeDesign.basePriceUsd)}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-[var(--space-xs)] sm:grid-cols-2">
                  {siteConfig.baseServices.map((service) => {
                    const active = service.id === activeBaseService.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setBaseServiceId(service.id)}
                        aria-pressed={active}
                        className={`choice-row text-left ${active ? "choice-row--active" : ""}`}
                      >
                        <span className="truncate font-medium text-[var(--color-ink)]">
                          {service.name}
                        </span>
                        <span className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                          {formatUsd(service.priceUsd)} ({formatDurationEs(service.durationMin)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Visual Length & Shape Guide */}
            <div className="grid grid-cols-1 gap-[var(--space-lg)] border-t border-[var(--color-rule)] pt-[var(--space-lg)] sm:grid-cols-2">
              <fieldset className="flex flex-col gap-[var(--space-sm)]">
                <legend className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  2. Largo de uña
                </legend>
                <div className="grid grid-cols-3 gap-[var(--space-xs)]">
                  {(["S", "M", "L"] as NailLength[]).map((len) => {
                    const active = selectedLength === len;
                    const delta = calculateLengthDeltaUsd(len, includedLength, siteConfig);
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setSelectedLength(len)}
                        aria-pressed={active}
                        className={`choice-row items-center py-3 text-center ${
                          active ? "choice-row--active" : ""
                        }`}
                      >
                        <NailShapeIcon
                          shape={selectedShape}
                          length={len}
                          active={active}
                          className="mb-1 h-12 w-9"
                        />
                        <span className="font-semibold text-[var(--color-ink)]">{len}</span>
                        <span className="tabular-nums text-[0.75rem] text-[var(--color-ink-2)]">
                          {delta === 0 ? "Incluido" : `+${formatUsd(delta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-[var(--space-sm)]">
                <legend className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  Forma de punta
                </legend>
                <div className="grid grid-cols-2 gap-[var(--space-xs)]">
                  {siteConfig.shapes.map((shape) => {
                    const active = selectedShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => setSelectedShape(shape.id)}
                        aria-pressed={active}
                        className={`choice-row flex-row items-center gap-2.5 px-3 py-2 text-left ${
                          active ? "choice-row--active" : ""
                        }`}
                      >
                        <NailShapeIcon
                          shape={shape.id}
                          length="M"
                          active={active}
                          className="h-10 w-7 shrink-0"
                        />
                        <span className="truncate font-medium text-[var(--color-ink)]">
                          {shape.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* 3. Extras & Removal (zero double charge for includedAddonIds) */}
            <fieldset className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-lg)]">
              <legend className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                3. Retiro y extras opcionales
              </legend>
              <div className="grid grid-cols-1 gap-[var(--space-xs)] sm:grid-cols-2">
                {siteConfig.addons.map((addon) => {
                  const isIncluded = includedAddonIds.includes(addon.id);
                  const isChecked = isIncluded || selectedAddonIds.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      className={`choice-row gap-2 ${isChecked ? "choice-row--active" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        disabled={isIncluded}
                        aria-pressed={isChecked}
                        className="flex w-full items-center justify-between gap-2 text-left disabled:cursor-default"
                      >
                        <span className="font-medium text-[var(--color-ink)]">{addon.label}</span>
                        <span className="tabular-nums shrink-0 text-[0.8125rem] font-medium text-[var(--color-accent)]">
                          {isIncluded
                            ? "Incluido ($0)"
                            : addon.priceUsd === 0
                              ? "$0"
                              : addon.perNail
                                ? `+${formatUsd(addon.priceUsd)}/u`
                                : `+${formatUsd(addon.priceUsd)}`}
                        </span>
                      </button>

                      {addon.perNail && !isIncluded && isChecked && (
                        <div className="flex items-center justify-between border-t border-[var(--color-rule)] pt-2 text-[0.8125rem]">
                          <span className="text-[var(--color-ink-2)]">Cantidad de uñas</span>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Restar una uña"
                              onClick={() => setNailArtCount((n) => Math.max(1, n - 1))}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-rule-strong)] text-[var(--color-ink)]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums min-w-5 text-center font-semibold text-[var(--color-ink)]">
                              {nailArtCount}
                            </span>
                            <button
                              type="button"
                              aria-label="Sumar una uña"
                              onClick={() => setNailArtCount((n) => Math.min(10, n + 1))}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-rule-strong)] text-[var(--color-ink)]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>

            {/* 4. Client Details & Preferred Turn */}
            <div className="flex flex-col gap-[var(--space-md)] border-t border-[var(--color-rule)] pt-[var(--space-lg)]">
              <h3 className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                4. Tus datos y turno preferido
              </h3>

              <div className="grid grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="clientName" className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                    Tu nombre
                  </label>
                  <input
                    id="clientName"
                    type="text"
                    autoComplete="name"
                    placeholder="Ej. Andrea Silva"
                    className="field-input"
                    {...register("clientName")}
                  />
                  {errors.clientName && (
                    <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                      {errors.clientName.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="clientWhatsapp" className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                    Tu WhatsApp
                  </label>
                  <input
                    id="clientWhatsapp"
                    type="tel"
                    autoComplete="tel"
                    placeholder="0422 / 0412 / 0414…"
                    className="field-input tabular-nums"
                    {...register("clientWhatsapp")}
                  />
                  {errors.clientWhatsapp && (
                    <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                      {errors.clientWhatsapp.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="preferredDay"
                    className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                  >
                    Día preferido
                  </label>
                  <EditorialSelect
                    id="preferredDay"
                    ariaLabel="Seleccionar día preferido"
                    options={daySelectOptions}
                    value={preferredDayValue}
                    onChange={(next) => setValue("preferredDay", next, { shouldValidate: true })}
                    leadingIcon={<CalendarDays className="h-4 w-4" />}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="preferredTurn"
                    className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                  >
                    Turno
                  </label>
                  <EditorialSelect
                    id="preferredTurn"
                    ariaLabel="Seleccionar turno preferido"
                    options={turnSelectOptions}
                    value={preferredTurnValue}
                    onChange={(next) => setValue("preferredTurn", next, { shouldValidate: true })}
                    leadingIcon={<Clock className="h-4 w-4" />}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="referenceUrl"
                  className="text-[0.875rem] font-medium text-[var(--color-ink)]"
                >
                  Enlace de referencia de Pinterest o Instagram{" "}
                  <span className="font-normal text-[var(--color-muted)]">(opcional)</span>
                </label>
                <input
                  id="referenceUrl"
                  type="url"
                  placeholder="https://pin.it/... o link del diseño que te gustó"
                  className="field-input"
                  {...register("referenceUrl")}
                />
                {errors.referenceUrl && (
                  <p role="alert" className="text-[0.8125rem] text-[var(--color-accent)]">
                    {errors.referenceUrl.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] pt-1">
                {confirmed ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmed(null);
                      reset();
                    }}
                    className="btn-secondary"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Nueva cotización</span>
                  </button>
                ) : (
                  <span className="text-[0.8125rem] text-[var(--color-muted)]">
                    Sin registro ni pagos dentro de la web.
                  </span>
                )}

                <button type="submit" className="btn-primary">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Generar pase de pre-reserva</span>
                </button>
              </div>
            </div>
          </form>

          {/* Right column: Stretched track so outer wrapper sticks smoothly until the bottom of the form */}
          <div className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <GlassTiltCard
                active
                className="n99-ticket flex flex-col gap-[var(--space-md)] p-5 md:p-6"
              >
            {/* Tinted rounded top module with circular thumbnail */}
            <div className="n99-ticket-head flex items-center gap-4 p-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[var(--color-ticket)]">
                <Image
                  src={activeDesign ? activeDesign.image : heroFallbackImage}
                  alt={activeDesign ? activeDesign.title : activeBaseService.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-[var(--color-ticket)] px-2.5 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-ink-2)]">
                    {confirmed ? `Ficha ${confirmed.code}` : "Cotización en vivo"}
                  </span>
                  <span className="tabular-nums inline-flex items-center gap-1 text-[0.75rem] font-medium text-[var(--color-muted)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{formatDurationEs(durationMin)}</span>
                  </span>
                </div>
                <h3 className="font-editorial mt-1 truncate text-[1.45rem] font-medium leading-tight text-[var(--color-ink)]">
                  {activeDesign ? `#${activeDesign.code} ${activeDesign.title}` : activeBaseService.name}
                </h3>
                <p className="truncate text-[0.75rem] text-[var(--color-muted)]">
                  {siteConfig.brand.name} · {siteConfig.brand.zone}
                </p>
              </div>
            </div>

            {/* 2-column divided receipt row (N99° signature) */}
            <div className="grid grid-cols-2 divide-x divide-[var(--color-rule)] border-b border-[var(--color-rule)] pb-[var(--space-md)]">
              <div className="flex flex-col gap-0.5 pr-3">
                <span className="text-[0.75rem] font-medium text-[var(--color-muted)]">
                  Forma y largo
                </span>
                <span className="text-[0.875rem] font-semibold text-[var(--color-ink)]">
                  {shapeLabel}
                </span>
                <span className="text-[0.75rem] text-[var(--color-ink-2)]">
                  {siteConfig.lengthSurcharges[selectedLength].label}
                </span>
              </div>

              <div className="flex flex-col gap-0.5 pl-3">
                <span className="text-[0.75rem] font-medium text-[var(--color-muted)]">
                  Abono de reserva
                </span>
                <span className="tabular-nums text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  {formatUsd(quote.depositUsd)}
                </span>
                <span className="tabular-nums text-[0.75rem] text-[var(--color-ink-2)]">
                  {quote.depositVes !== null ? formatVes(quote.depositVes) : "Tasa BCV al confirmar"}
                </span>
              </div>
            </div>

            <dl className="flex flex-col gap-[var(--space-sm)] text-[0.9375rem]">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[var(--color-muted)]">Extras incluidos / agregados</dt>
                <dd className="max-w-[24ch] text-right text-[0.875rem] font-medium text-[var(--color-ink)]">
                  {addonsSummaryText}
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-t border-[var(--color-rule)] pt-[var(--space-sm)]">
                <dt className="font-semibold text-[var(--color-ink)]">Total estimado</dt>
                <dd className="tabular-nums text-right">
                  <span className="font-editorial block text-[2rem] font-semibold leading-none text-[var(--color-ink)]">
                    {formatUsd(quote.totalUsd)}
                  </span>
                  <span className="mt-1 block text-[0.8125rem] text-[var(--color-muted)]">
                    {quote.totalVes !== null
                      ? `${formatVes(quote.totalVes)} BCV`
                      : BCV_UNAVAILABLE_LABEL}
                  </span>
                </dd>
              </div>
            </dl>

            {confirmed && (
              <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
                <p className="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[var(--color-ink)]">
                  <Check className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
                  <span>
                    Pre-reserva lista para {confirmed.clientName} ({confirmed.preferredDay})
                  </span>
                </p>
                <a
                  href={confirmed.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Enviar pre-reserva por WhatsApp</span>
                </a>
              </div>
            )}

            {/* Pago Movil 1-Click receipt footer */}
            <div className="flex flex-col gap-[var(--space-xs)] rounded-[var(--radius-inner)] bg-[var(--color-paper)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.8125rem] font-semibold text-[var(--color-ink)]">
                  Pago Móvil para abono
                </span>
                <button
                  type="button"
                  onClick={handleCopyPagoMovil}
                  className="btn-ghost-light"
                >
                  <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Copiar datos</span>
                </button>
              </div>
              <p className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                {siteConfig.payments.pagoMovil.bank} / {siteConfig.payments.pagoMovil.idDocument} /{" "}
                <span className="whitespace-nowrap">{siteConfig.payments.pagoMovil.phone}</span>
              </p>
              <p className="text-[0.75rem] font-medium text-[var(--color-accent)]">
                {siteConfig.payments.pagoMovil.verificationNote}
              </p>
            </div>
              </GlassTiltCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
