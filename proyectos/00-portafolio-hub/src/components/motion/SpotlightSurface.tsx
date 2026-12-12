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
  const ref = useRef<HTMLDivElement | null>(null);
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFinePointer(fine && !reduced);
  }, []);

  const active = enabled && finePointer;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    ref.current.style.setProperty("--spot-x", `${x}px`);
    ref.current.style.setProperty("--spot-y", `${y}px`);
    ref.current.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        active
          ? ({ "--spot-accent": accentHex } as React.CSSProperties)
          : undefined
      }
      className={`spotlight-surface relative ${active ? "spotlight-surface--active" : ""} ${className}`}
    >
      {children}
      {active && <span aria-hidden="true" className="spotlight-glow" />}
    </div>
  );
}
