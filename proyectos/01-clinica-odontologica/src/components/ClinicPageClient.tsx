"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { Calendar, MessageCircle, ShieldCheck } from "lucide-react";
import { Toaster } from "sonner";
import { BookingSection } from "@/components/BookingSection";
import { HeroSection } from "@/components/HeroSection";
import { LocationFaqSection } from "@/components/LocationFaqSection";
import { Navbar } from "@/components/Navbar";
import { ServicesCatalog } from "@/components/ServicesCatalog";
import { TeamSection } from "@/components/TeamSection";
import { WebBotWidget } from "@/components/WebBotWidget";
import { LenisSmoothScroll } from "@/components/motion/LenisSmoothScroll";
import { siteConfig } from "@/config/site.config";
import type { BcvRateResult } from "@/lib/pricing";

interface ClinicPageClientProps {
  initialOpenLabel: string;
  initialNextSlotLabel: string;
}

export function ClinicPageClient({
  initialOpenLabel,
  initialNextSlotLabel,
}: ClinicPageClientProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    siteConfig.services[1]?.id ?? siteConfig.services[0]?.id ?? "",
  );
  const [bcv, setBcv] = useState<BcvRateResult>({
    rate: null,
    updatedAt: null,
    source: null,
  });
  const [botOpen, setBotOpen] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch("/api/bcv-rate")
      .then((res) => (res.ok ? (res.json() as Promise<BcvRateResult>) : null))
      .then((data) => {
        if (active && data && typeof data.rate === "number" && data.rate > 0) {
          setBcv(data);
        }
      })
      .catch(() => {
        // Safe verification notice stays active
      });

    return () => {
      active = false;
    };
  }, []);

  const handleJumpToBooking = (serviceId?: string) => {
    if (serviceId) {
      setSelectedServiceId(serviceId);
    }
    const target = document.getElementById("agendar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LenisSmoothScroll enabled paused={detailDrawerOpen} />

      <div className="min-h-[100svh] pb-20 md:pb-0">
        <Toaster position="top-center" richColors />

        <div className="hero-canvas">
          <Navbar />
          <HeroSection
            initialOpenLabel={initialOpenLabel}
            initialNextSlotLabel={initialNextSlotLabel}
            bcv={bcv}
          />
        </div>

        <main>
          <ServicesCatalog
            bcv={bcv}
            selectedServiceId={selectedServiceId}
            onSelectService={setSelectedServiceId}
            onDrawerOpenChange={setDetailDrawerOpen}
          />
          <BookingSection
            selectedServiceId={selectedServiceId}
            onSelectService={setSelectedServiceId}
            bcv={bcv}
          />
          <TeamSection />
          <LocationFaqSection />
        </main>

        <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface-base)] py-[var(--space-2xl)]">
          <div className="aura-container flex flex-col gap-[var(--space-lg)] md:flex-row md:items-end md:justify-between md:pr-56">
            <div className="flex max-w-[48ch] flex-col gap-[var(--space-xs)]">
              <p className="text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                {siteConfig.brand.name}
              </p>
              <p className="text-[0.875rem] text-[var(--ink-secondary)]">
                {siteConfig.brand.zone}, {siteConfig.brand.city}. {siteConfig.brand.covRegistration}.
              </p>
              <p className="text-[0.8125rem] text-[var(--ink-secondary)]">
                {siteConfig.demoDisclaimer}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-md)] text-[0.875rem]">
              <a
                href="#servicios"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Servicios
              </a>
              <a
                href="#agendar"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Agendar
              </a>
              <a
                href="#equipo"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Equipo
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-primary)] hover:underline"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Panel /admin (Demo)</span>
              </Link>
            </div>
          </div>
        </footer>

        {/* Mobile Sticky Action Bar (< 768px) */}
        <div className="mobile-sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-hairline)] px-[var(--space-md)] py-[var(--space-xs)] md:hidden">
          <div className="grid grid-cols-2 gap-[var(--space-xs)]">
            <button
              type="button"
              onClick={() => handleJumpToBooking()}
              className="btn-primary min-h-12 w-full px-3 text-[0.875rem]"
            >
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Agendar cita</span>
            </button>
            <button
              type="button"
              onClick={() => setBotOpen((prev) => !prev)}
              className="btn-secondary min-h-12 w-full px-3 text-[0.875rem]"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <span>{botOpen ? "Cerrar ayuda" : "Asistente"}</span>
            </button>
          </div>
        </div>

        <WebBotWidget
          bcv={bcv}
          isOpen={botOpen}
          onToggle={setBotOpen}
          onJumpToBooking={handleJumpToBooking}
        />
      </div>
    </MotionConfig>
  );
}
