"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import type { HubTheme, MotionMode } from "./types";

const PaperRefractBackground = dynamic(
  () => import("./PaperRefractBackground").then((mod) => mod.PaperRefractBackground),
  { ssr: false },
);

const OglPrismBackground = dynamic(
  () => import("./OglPrismBackground").then((mod) => mod.OglPrismBackground),
  { ssr: false },
);

interface HeroShaderBackdropProps {
  theme: HubTheme;
  mode: MotionMode;
}

export function HeroShaderBackdrop({ theme, mode }: HeroShaderBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0"
        >
          {mode === "refract" ? (
            <PaperRefractBackground theme={theme} />
          ) : (
            <OglPrismBackground theme={theme} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Seamless vertical mask blending shader into solid --color-paper */}
      <div className="hero-shader-mask absolute inset-0" />
    </div>
  );
}
