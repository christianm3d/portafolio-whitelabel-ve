"use client";

import dynamic from "next/dynamic";
import type { BackdropVariant, HubTheme } from "./FrostedPrismCanvas";

const FrostedPrismCanvas = dynamic(
  () => import("./FrostedPrismCanvas").then((mod) => mod.FrostedPrismCanvas),
  { ssr: false },
);

interface FrostedPrismBackdropProps {
  theme: HubTheme;
  variant?: BackdropVariant;
}

export function FrostedPrismBackdrop({ theme, variant = "hero" }: FrostedPrismBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <FrostedPrismCanvas theme={theme} variant={variant} />
      <div
        className={
          variant === "hero"
            ? "hero-shader-mask absolute inset-0"
            : "echo-shader-mask absolute inset-0"
        }
      />
    </div>
  );
}
