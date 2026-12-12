export type HubTheme = "dark" | "light";
export type MotionMode = "refract" | "agency";

export interface MotionModeMeta {
  id: MotionMode;
  shortLabel: string;
  label: string;
  engineLabel: string;
  description: string;
}

export const MOTION_MODES: Record<MotionMode, MotionModeMeta> = {
  refract: {
    id: "refract",
    shortLabel: "1",
    label: "Refracción",
    engineLabel: "Opción 1 · Paper Shaders + Motion + Tilt 3D",
    description: "Luz tonal contenida en el Hero con física de resortes y 3D sutil.",
  },
  agency: {
    id: "agency",
    shortLabel: "2",
    label: "Inmersivo",
    engineLabel: "Opción 2 · OGL Interactivo + Spotlight + Lenis",
    description: "Ondas prismáticas reactivas al cursor, brillo por nicho y scroll sedoso.",
  },
};
