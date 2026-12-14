import type { NailLength, NailShape } from "@/config/site.config";

interface NailShapeIconProps {
  shape: NailShape;
  length?: NailLength;
  active?: boolean;
  className?: string;
}

const TOP_Y_BY_LENGTH: Record<NailLength, number> = {
  S: 19,
  M: 12,
  L: 4,
};

function buildNailPath(shape: NailShape, length: NailLength): string {
  const t = TOP_Y_BY_LENGTH[length];
  // Shared U-shaped cuticle base (from right x=24.5, y=30 around cuticle bottom y=39.5 to left x=11.5, y=30)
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
      const taperMid = t + (30 - t) * 0.42;
      return `M 11.5 30 C 11.5 ${taperMid} 13.7 ${t + 2.4} 16.6 ${t + 0.5} Q 18 ${t - 0.3} 19.4 ${t + 0.5} C 22.3 ${t + 2.4} 24.5 ${taperMid} 24.5 30 ${base} Z`;
    }

    case "stiletto": {
      const tip = Math.max(1.5, t - 1);
      const mid = tip + (30 - tip) * 0.48;
      return `M 11.5 30 C 11.6 ${mid} 14.3 ${tip + 5.2} 18 ${tip} C 21.7 ${tip + 5.2} 24.4 ${mid} 24.5 30 ${base} Z`;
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
      {/* Finger silhouette (open bottom linework matching reference chart) */}
      <path
        d="M 8 51 L 8 29 C 8 23.5 11.6 21.2 18 21.2 C 24.4 21.2 28 23.5 28 29 L 28 51"
        fill="var(--color-paper-2)"
        stroke={fingerStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Nail plate silhouette */}
      <path
        d={nailPath}
        fill={active ? "var(--color-accent)" : "var(--color-card)"}
        fillOpacity={active ? 0.22 : 1}
        stroke={nailStroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Subtle polish highlight / cuticle contour */}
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
