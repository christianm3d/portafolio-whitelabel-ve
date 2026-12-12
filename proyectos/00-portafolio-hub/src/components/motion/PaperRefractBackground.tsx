"use client";

import { useEffect, useRef, useState } from "react";
import { MeshGradient } from "@paper-design/shaders-react";
import type { HubTheme } from "./types";

interface PaperRefractBackgroundProps {
  theme: HubTheme;
}

const DUSK_COLORS = ["#0f111a", "#171c30", "#2d3866", "#162d38"];
const REFRACT_COLORS = ["#f6f8fc", "#e5eef9", "#d6e4f7", "#eef3fa"];

export function PaperRefractBackground({ theme }: PaperRefractBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);

    const node = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.02 },
      );
      observer.observe(node);
    }

    return () => {
      mq.removeEventListener("change", onChange);
      observer?.disconnect();
    };
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      <MeshGradient
        colors={theme === "dark" ? DUSK_COLORS : REFRACT_COLORS}
        distortion={theme === "dark" ? 0.55 : 0.42}
        swirl={theme === "dark" ? 0.32 : 0.24}
        grainMixer={0.12}
        grainOverlay={theme === "dark" ? 0.06 : 0.03}
        speed={isVisible ? 0.18 : 0}
        minPixelRatio={1}
        maxPixelCount={1280 * 800}
        style={{
          width: "100%",
          height: "100%",
          opacity: theme === "dark" ? 0.78 : 0.92,
        }}
      />
    </div>
  );
}
