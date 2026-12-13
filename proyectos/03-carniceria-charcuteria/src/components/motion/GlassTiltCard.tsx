"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

interface GlassTiltCardProps {
  active?: boolean;
  className?: string;
  children: ReactNode;
}

const TILT_SPRING = { stiffness: 190, damping: 24, mass: 0.75 };
const SHEEN_SPRING = { stiffness: 150, damping: 28, mass: 0.8 };

export function GlassTiltCard({
  active = true,
  className = "",
  children,
}: GlassTiltCardProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [interactive, setInteractive] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const sheenXRaw = useMotionValue(0);
  const sheenOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, TILT_SPRING);
  const rotateY = useSpring(rotateYRaw, TILT_SPRING);
  const sheenX = useSpring(sheenXRaw, SHEEN_SPRING);
  const sheenOpacity = useSpring(sheenOpacityRaw, { stiffness: 170, damping: 28 });

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setInteractive(fine && !reduced);
  }, []);

  const canTilt = interactive && active;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rotateYRaw.set((px - 0.5) * 6.4);
    rotateXRaw.set((0.5 - py) * 6.4);
    sheenXRaw.set((px - 0.5) * rect.width * 0.75);
    sheenOpacityRaw.set(1);
  };

  const handlePointerLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    sheenOpacityRaw.set(0);
  };

  return (
    <div style={{ perspective: "1100px" }} className="w-full">
      <motion.div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={canTilt ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className={`relative overflow-hidden will-change-transform ${className}`}
      >
        {children}

        {canTilt && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: sheenOpacity }}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[var(--radius-card)]"
          >
            <motion.div
              style={{ x: sheenX }}
              className="pass-glass-sheen absolute -inset-y-12 left-1/2 w-[54%] -translate-x-1/2 will-change-transform"
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
