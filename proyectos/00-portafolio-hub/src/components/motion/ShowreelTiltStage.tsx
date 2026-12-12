"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import type { MotionMode } from "./types";

interface ShowreelTiltStageProps {
  mode: MotionMode;
  children: ReactNode;
}

const SPRING_CONFIG = { stiffness: 210, damping: 24, mass: 0.7 };

export function ShowreelTiltStage({ mode, children }: ShowreelTiltStageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [interactive, setInteractive] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, SPRING_CONFIG);
  const rotateY = useSpring(rotateYRaw, SPRING_CONFIG);
  const glareOpacity = useSpring(glareOpacityRaw, { stiffness: 180, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, oklch(98% 0.02 268 / ${
    mode === "agency" ? "0.22" : "0.14"
  }), transparent 72%)`;

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setInteractive(fine && !reduced);
  }, []);

  const maxTilt = mode === "agency" ? 5 : 3.2;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rotateYRaw.set((px - 0.5) * maxTilt * 2);
    rotateXRaw.set((0.5 - py) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacityRaw.set(1);
  };

  const handlePointerLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareOpacityRaw.set(0);
  };

  return (
    <div style={{ perspective: "1200px" }} className="w-full">
      <motion.div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={interactive ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className="stage-frame relative aspect-video w-full will-change-transform"
      >
        {children}
        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg, opacity: glareOpacity }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[var(--radius-card)]"
          />
        )}
      </motion.div>
    </div>
  );
}
