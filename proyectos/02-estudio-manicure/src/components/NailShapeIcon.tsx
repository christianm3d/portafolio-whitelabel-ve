import type { NailLength, NailShape } from "@/config/site.config";

interface NailShapeIconProps {
  shape: NailShape;
  length?: NailLength;
  active?: boolean;
  className?: string;
}

const TOP_Y_BY_LENGTH: Record<NailLength, number> = {
  S: 17.5,
  M: 10.5,
  L: 3.5,
};

function buildNailPath(shape: NailShape, length: NailLength): string {
  const t = TOP_Y_BY_LENGTH[length];
  // Shared U-shaped cuticle base (from right x=24.5, y=30 around cuticle bottom y=39.6 to left x=11.5, y=30)
  const base =
    "C 24.5 36.8 21.6 39.6 18 39.6 C 14.4 39.6 11.5 36.8 11.5 30";

  switch (shape) {
    case "cuadrada":
      return `M 11.5 30 L 11.5 ${t + 1.4} Q 11.5 ${t} 13 ${t} L 23 ${t} Q 24.5 ${t} 24.5 ${t + 1.4} L 24.5 30 ${base} Z`;

    case "ovalada": {
      const shoulder = t + 6.5;
      return `M 11.5 30 L 11.5 ${shoulder} C 11.5 ${t + 1.4} 14.3 ${t} 18 ${t} C 21.7 ${t} 24.5 ${t + 1.4} 24.5 ${shoulder} L 24.5 30 ${base} Z`;
    }

    case "almendrada": {
      const tip = Math.max(2.5, t - 0.5);
      const taperMid = tip + (26 - tip) * 0.45;
      return `M 11.5 30 L 11.5 26 C 11.5 ${taperMid} 13.7 ${tip + 2.4} 16.6 ${tip + 0.5} Q 18 ${tip - 0.3} 19.4 ${tip + 0.5} C 22.3 ${tip + 2.4} 24.5 ${taperMid} 24.5 26 L 24.5 30 ${base} Z`;
    }

    case "stiletto": {
      // Stiletto carries a sleeker pointed taper across S, M and L
      const tip = length === "S" ? 14.5 : length === "M" ? 8.5 : 2;
      const mid = tip + (25.5 - tip) * 0.54;
      return `M 11.5 30 L 11.5 25.5 C 11.6 ${mid} 14.5 ${tip + 4.4} 18 ${tip} C 21.5 ${tip + 4.4} 24.4 ${mid} 24.5 25.5 L 24.5 30 ${base} Z`;
    }
  }
}

export function NailShapeIcon({
  shape,
  length = "M",
  active = false,
  className = "h-10 w-7",
}: NailShapeIconProps) {
  const nailPath = buildNailPath(shape, length);
  const nailStroke = active ? "var(--color-accent)" : "var(--color-ink-2)";
  const fingerStroke = active ? "var(--color-ink-2)" : "var(--color-muted)";

  return (
    <svg
      viewBox="0 0 36 52"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Finger silhouette positioned cleanly below the free edge */}
      <path
        d="M 8 51 L 8 31 C 8 25.8 11.6 24.5 18 24.5 C 24.4 24.5 28 25.8 28 31 L 28 51"
        fill="var(--color-paper-2)"
        stroke={fingerStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 100% opaque nail base so the finger contour never bleeds through */}
      <path d={nailPath} fill="var(--color-card)" />

      {/* Nail plate tint (when active) + crisp outline */}
      <path
        d={nailPath}
        fill={active ? "var(--color-accent)" : "none"}
        fillOpacity={active ? 0.24 : 0}
        stroke={nailStroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Subtle cuticle contour */}
      <path
        d="M 14.2 35.6 C 15.2 37.1 16.5 37.8 18 37.8 C 19.5 37.8 20.8 37.1 21.8 35.6"
        stroke={nailStroke}
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
