"use client";

import { useEffect, useRef, useState } from "react";
import { MeshGradient } from "@paper-design/shaders-react";
import type { PaperShaderElement } from "@paper-design/shaders";

export type HubTheme = "dark" | "light";
export type BackdropVariant = "hero" | "echo";

interface FrostedPrismCanvasProps {
  theme: HubTheme;
  variant?: BackdropVariant;
}

// Pure Dusk Obsidian -> Deep Night Indigo -> Slate Sapphire -> Restrained Periwinkle (ZERO green)
const DUSK_COLORS = ["#0c0e16", "#121628", "#1f284d", "#4c5fa3"];
// Crisp Refract Gallery White -> Porcelain Ice -> Mineral Mist -> Delicate Cobalt Fold
const REFRACT_COLORS = ["#f7f9fc", "#eef3fa", "#dae5f6", "#a8c1ea"];

export function FrostedPrismCanvas({ theme, variant = "hero" }: FrostedPrismCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shaderRef = useRef<PaperShaderElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Smooth GPU-uniform pointer parallax (zero React re-renders)
  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let visible = true;
    let rafId = 0;

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) visible = entry.isIntersecting;
            },
            { threshold: 0.02 },
          )
        : null;
    observer?.observe(container);

    const strengthX = variant === "hero" ? 0.16 : 0.1;
    const strengthY = variant === "hero" ? 0.11 : 0.07;

    const handlePointerMove = (event: PointerEvent) => {
      if (!visible) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (event.clientY < rect.top - 120 || event.clientY > rect.bottom + 120) return;

      const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) - 0.5;
      const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) - 0.5;
      target.x = -nx * strengthX * 2;
      target.y = ny * strengthY * 2;
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible) return;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) return;

      current.x += dx * 0.065;
      current.y += dy * 0.065;

      shaderRef.current?.paperShaderMount?.setUniforms({
        u_offsetX: current.x,
        u_offsetY: current.y,
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [reducedMotion, variant]);

  if (reducedMotion) return null;

  const isDark = theme === "dark";
  const isEcho = variant === "echo";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      <MeshGradient
        ref={shaderRef}
        colors={isDark ? DUSK_COLORS : REFRACT_COLORS}
        distortion={isDark ? 0.72 : 0.62}
        swirl={isDark ? 0.48 : 0.44}
        grainMixer={isDark ? 0.38 : 0.34}
        grainOverlay={isDark ? 0.14 : 0.07}
        speed={isEcho ? 0.12 : 0.2}
        scale={1.15}
        minPixelRatio={1}
        maxPixelCount={1440 * 900}
        style={{
          width: "100%",
          height: "100%",
          opacity: isEcho ? (isDark ? 0.56 : 0.58) : isDark ? 0.84 : 0.88,
        }}
      />
    </div>
  );
}
