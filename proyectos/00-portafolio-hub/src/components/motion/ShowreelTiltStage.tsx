"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

interface ShowreelTiltStageProps {
  children: ReactNode;
}

const TILT_SPRING = { stiffness: 190, damping: 24, mass: 0.75 };
const ORB_SPRING = { stiffness: 135, damping: 26, mass: 0.85 };

export function ShowreelTiltStage({ children }: ShowreelTiltStageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [interactive, setInteractive] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const orbXRaw = useMotionValue(0);
  const orbYRaw = useMotionValue(0);
  const sheenOpacityRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, TILT_SPRING);
  const rotateY = useSpring(rotateYRaw, TILT_SPRING);
  const orbX = useSpring(orbXRaw, ORB_SPRING);
  const orbY = useSpring(orbYRaw, ORB_SPRING);
  const sheenOpacity = useSpring(sheenOpacityRaw, { stiffness: 160, damping: 28 });

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setInteractive(fine && !reduced);
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;
    const px = relX / rect.width;
    const py = relY / rect.height;

    rotateYRaw.set((px - 0.5) * 7.6);
    rotateXRaw.set((0.5 - py) * 7.6);
    orbXRaw.set(relX - 180);
    orbYRaw.set(relY - 180);
    sheenOpacityRaw.set(1);
  };

  const handlePointerLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    sheenOpacityRaw.set(0);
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

        {/* True Gaussian-blurred frosted glass sheen following pointer smoothly */}
        {interactive && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: sheenOpacity }}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[var(--radius-card)]"
          >
            <motion.div
              style={{ x: orbX, y: orbY }}
              className="showreel-gaussian-orb h-[360px] w-[360px] rounded-full will-change-transform"
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
