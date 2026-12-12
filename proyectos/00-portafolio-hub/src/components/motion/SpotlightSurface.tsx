"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface SpotlightSurfaceProps {
  enabled: boolean;
  accentHex: string;
  className?: string;
  children: ReactNode;
}

export function SpotlightSurface({
  enabled,
  accentHex,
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

  const active = enabled && finePointer;

  const updateOrb = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    const orb = orbRef.current;
    if (!container || !orb) return;
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left - 140;
    const y = clientY - rect.top - 140;
    orb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!active) return;
    setHovered(true);
    window.requestAnimationFrame(() => updateOrb(event.clientX, event.clientY));
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!active) return;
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
      className={`spotlight-surface relative overflow-hidden ${className}`}
    >
      {children}
      {active && hovered && (
        <span
          ref={orbRef}
          aria-hidden="true"
          style={{ backgroundColor: accentHex }}
          className="spotlight-gaussian-orb"
        />
      )}
    </div>
  );
}
