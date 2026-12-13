"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface SpotlightSurfaceProps {
  accentHex?: string;
  className?: string;
  children: ReactNode;
}

export function SpotlightSurface({
  accentHex = "#0D7A6F",
  className = "",
  children,
}: SpotlightSurfaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const orbRef = useRef<HTMLSpanElement | null>(null);
  const [finePointer, setFinePointer] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFinePointer(fine && !reduced);
  }, []);

  const updateOrb = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    const orb = orbRef.current;
    if (!container || !orb) return;
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left - 130;
    const y = clientY - rect.top - 130;
    orb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer) return;
    setHovered(true);
    window.requestAnimationFrame(() => updateOrb(event.clientX, event.clientY));
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer) return;
    updateOrb(event.clientX, event.clientY);
  };

  const handlePointerLeave = () => {
    setHovered(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {finePointer && hovered && (
        <span
          ref={orbRef}
          aria-hidden="true"
          style={{ backgroundColor: accentHex }}
          className="spotlight-gaussian-orb"
        />
      )}
      <div className="relative z-10 flex h-full flex-col justify-between gap-[var(--space-lg)]">
        {children}
      </div>
    </div>
  );
}
