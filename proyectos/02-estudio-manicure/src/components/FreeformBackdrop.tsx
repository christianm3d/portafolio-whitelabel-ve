"use client";

import { useId } from "react";

interface FreeformBackdropProps {
  variant: "hero" | "lookbook" | "cream";
  enabled: boolean;
}

/**
 * Illustrator-inspired Freeform Gradient built with irregular organic Bezier
 * color nodes, wide Gaussian diffusion, and subtle editorial silk grain.
 * Colors read live from CSS theme tokens so switching between Espresso,
 * Rosa Antigua, and Salvia updates every fold instantaneously.
 */
export function FreeformBackdrop({ variant, enabled }: FreeformBackdropProps) {
  const uid = useId().replace(/:/g, "");

  if (!enabled) return null;

  const blurId = `ff-blur-${variant}-${uid}`;
  const grainId = `ff-grain-${variant}-${uid}`;

  if (variant === "cream") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="110" />
            </filter>
            <filter id={grainId}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.75"
                numOctaves="2"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          <g filter={`url(#${blurId})`}>
            <path
              className="freeform-fold-a"
              fill="var(--mesh-light-1)"
              opacity="0.9"
              d="M-120,80 C180,-40 520,60 660,290 C800,520 480,690 190,620 C-100,550 -240,260 -120,80 Z"
            />
            <path
              className="freeform-fold-b"
              fill="var(--mesh-light-2)"
              opacity="0.82"
              d="M840,120 C1120,-20 1520,90 1540,420 C1560,720 1240,940 940,810 C680,700 620,280 840,120 Z"
            />
            <path
              fill="var(--mesh-light-3)"
              opacity="0.95"
              d="M360,340 C600,200 940,260 1020,500 C1100,740 720,920 440,820 C180,720 180,460 360,340 Z"
            />
          </g>

          <rect
            width="1440"
            height="900"
            filter={`url(#${grainId})`}
            opacity="0.025"
          />
        </svg>
      </div>
    );
  }

  const isHero = variant === "hero";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <filter id={blurId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="105" />
          </filter>
          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        <g filter={`url(#${blurId})`}>
          {isHero ? (
            <>
              {/* Deep organic anchor shadow (lower-left) */}
              <path
                fill="var(--mesh-5)"
                opacity="0.82"
                d="M-180,480 C120,380 460,520 580,760 C680,960 220,1040 -120,940 Z"
              />
              {/* Broad velvet mid-tone ribbon */}
              <path
                className="freeform-fold-a"
                fill="var(--mesh-1)"
                opacity="0.88"
                d="M-80,-120 C280,-180 680,-40 760,240 C840,520 420,660 100,560 C-180,470 -260,80 -80,-120 Z"
              />
              {/* Warm upper-right sweeping fold */}
              <path
                className="freeform-fold-b"
                fill="var(--mesh-2)"
                opacity="0.85"
                d="M620,-140 C980,-220 1480,-60 1540,280 C1600,620 1220,760 920,620 C640,480 420,80 620,-140 Z"
              />
              {/* Organic non-linear luminous fold (right-center) */}
              <path
                className="freeform-fold-a"
                fill="var(--mesh-3)"
                opacity="0.68"
                d="M840,140 C1120,20 1480,180 1460,480 C1440,760 1060,920 820,740 C600,580 640,240 840,140 Z"
              />
              {/* Soft silk highlight crest */}
              <path
                className="freeform-fold-b"
                fill="var(--mesh-4)"
                opacity="0.34"
                d="M220,-80 C440,-160 740,-40 720,170 C700,360 360,340 200,220 C80,130 80,-20 220,-80 Z"
              />
            </>
          ) : (
            <>
              {/* Lookbook inverted diagonal silk flow (distinct from Hero) */}
              <path
                fill="var(--mesh-5)"
                opacity="0.72"
                d="M920,520 C1180,440 1520,560 1560,860 C1600,1040 1080,1060 820,920 Z"
              />
              <path
                className="freeform-fold-b"
                fill="var(--mesh-2)"
                opacity="0.76"
                d="M-120,-80 C240,-180 660,-20 680,280 C700,580 280,760 -40,620 C-260,520 -260,80 -120,-80 Z"
              />
              <path
                className="freeform-fold-a"
                fill="var(--mesh-3)"
                opacity="0.62"
                d="M520,180 C860,40 1340,80 1460,360 C1580,640 1160,880 780,760 C440,640 280,300 520,180 Z"
              />
              <path
                className="freeform-fold-b"
                fill="var(--mesh-4)"
                opacity="0.28"
                d="M100,480 C340,360 660,460 680,700 C700,920 320,980 100,840 C-80,720 -60,560 100,480 Z"
              />
            </>
          )}
        </g>

        {/* Fine silk grain to eliminate gradient banding */}
        <rect
          width="1440"
          height="900"
          filter={`url(#${grainId})`}
          opacity="0.045"
        />
      </svg>
    </div>
  );
}
