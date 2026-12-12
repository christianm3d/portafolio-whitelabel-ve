"use client";

import { useEffect, useRef } from "react";
import { Color, Mesh, Program, Renderer, Triangle } from "ogl";

export type HubTheme = "dark" | "light";
export type BackdropVariant = "hero" | "echo";

interface FrostedPrismCanvasProps {
  theme: HubTheme;
  variant?: BackdropVariant;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec3 uBase;
  uniform vec3 uLobeA;
  uniform vec3 uLobeB;
  uniform vec3 uLobeC;
  uniform float uIntensity;
  uniform float uFrost;

  varying vec2 vUv;

  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

    float t = uTime * 0.20;

    // Fine frosted-glass optical texture (subtle, matte, never noisy)
    float fineFrost = hash(gl_FragCoord.xy + fract(uTime * 0.11)) - 0.5;
    float softFrost = fbm(p * 4.2 + vec2(t * 0.22, -t * 0.16)) - 0.5;
    vec2 warp = p + vec2(
      fbm(p * 1.5 + vec2(t * 0.35, 0.0)) - 0.5,
      fbm(p * 1.5 + vec2(0.0, -t * 0.30) + 4.2) - 0.5
    ) * 0.28;

    // Sculpted, localized Gaussian light pools (75-80% stays clean obsidian or porcelain)
    vec2 c1 = vec2(-0.38 * aspect + sin(t * 0.72) * 0.18, 0.24 + cos(t * 0.60) * 0.12);
    vec2 c2 = vec2(0.32 * aspect + cos(t * 0.64) * 0.16, -0.06 + sin(t * 0.52) * 0.14);
    vec2 c3 = vec2(0.06 * aspect + sin(t * 0.48) * 0.20, 0.22 + cos(t * 0.80) * 0.12);

    float g1 = exp(-dot(warp - c1, warp - c1) * 2.6);
    float g2 = exp(-dot(warp - c2, warp - c2) * 3.1);
    float g3 = exp(-dot(warp - c3, warp - c3) * 3.8);

    // Delicate cursor-reactive frosted bloom
    float distM = length(p - m);
    float mouseBloom = exp(-distM * distM * 4.4) * 0.44;
    float mouseHalo = exp(-distM * distM * 1.9) * 0.20;

    vec3 col = uBase;
    col = mix(col, uLobeA, clamp((g1 * 0.78 + mouseHalo) * uIntensity, 0.0, 0.62));
    col = mix(col, uLobeB, clamp((g2 * 0.72 + g3 * 0.25) * uIntensity, 0.0, 0.52));
    col = mix(col, uLobeC, clamp((g3 * 0.32 + mouseBloom * 0.46) * uIntensity, 0.0, 0.34));

    // Tactile frosted glass diffusion (only subtle modulation over the light pools + micro grain)
    float lightMask = clamp(g1 + g2 + g3 + mouseBloom, 0.18, 1.0);
    col += softFrost * (uFrost * 0.45) * lightMask;
    col += fineFrost * uFrost;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function getPalette(theme: HubTheme, variant: BackdropVariant) {
  const isEcho = variant === "echo";

  if (theme === "dark") {
    return {
      // Restrained Dusk Obsidian -> Quiet Indigo -> Muted Sapphire -> Subtle Periwinkle-Silver
      base: new Color(isEcho ? "#151722" : "#0e1018"),
      lobeA: new Color("#19203a"),
      lobeB: new Color("#283566"),
      lobeC: new Color("#7386cc"),
      intensity: isEcho ? 0.34 : 0.48,
      frost: isEcho ? 0.022 : 0.032,
    };
  }

  return {
    // Crisp Refract Porcelain -> Airy Ice Mist -> Delicate Mineral Cobalt (stays unmistakably light)
    base: new Color(isEcho ? "#eff2f8" : "#f6f8fb"),
    lobeA: new Color("#e1eaf7"),
    lobeB: new Color("#cfdef5"),
    lobeC: new Color("#93b0e4"),
    intensity: isEcho ? 0.36 : 0.50,
    frost: isEcho ? 0.016 : 0.022,
  };
}

export function FrostedPrismCanvas({ theme, variant = "hero" }: FrostedPrismCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const themeRef = useRef<HubTheme>(theme);
  const variantRef = useRef<BackdropVariant>(variant);
  themeRef.current = theme;
  variantRef.current = variant;

  useEffect(() => {
    const program = programRef.current;
    if (!program) return;
    const pal = getPalette(theme, variant);
    program.uniforms.uBase.value = pal.base;
    program.uniforms.uLobeA.value = pal.lobeA;
    program.uniforms.uLobeB.value = pal.lobeB;
    program.uniforms.uLobeC.value = pal.lobeC;
    program.uniforms.uIntensity.value = pal.intensity;
    program.uniforms.uFrost.value = pal.frost;
  }, [theme, variant]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: false,
        antialias: false,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const { gl } = renderer;
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";
    container.appendChild(gl.canvas);

    const geometry = new Triangle(gl);
    const pal = getPalette(themeRef.current, variantRef.current);

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [container.clientWidth || 1, container.clientHeight || 1] },
        uMouse: { value: [0.58, 0.46] },
        uBase: { value: pal.base },
        uLobeA: { value: pal.lobeA },
        uLobeB: { value: pal.lobeB },
        uLobeC: { value: pal.lobeC },
        uIntensity: { value: pal.intensity },
        uFrost: { value: pal.frost },
      },
    });
    programRef.current = program;

    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [width, height];
    };
    resize();

    const targetMouse = { x: 0.58, y: 0.46 };
    const currentMouse = { x: 0.58, y: 0.46 };
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const handlePointerMove = (event: PointerEvent) => {
      if (!finePointer) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (event.clientY < rect.top - 120 || event.clientY > rect.bottom + 120) return;
      targetMouse.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));
    };

    let visible = true;
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) visible = entry.isIntersecting;
            },
            { threshold: 0.02 },
          )
        : null;
    observer?.observe(container);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!visible) return;

      elapsed += dt;
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.055;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.055;

      program.uniforms.uTime.value = elapsed;
      program.uniforms.uMouse.value = [currentMouse.x, currentMouse.y];
      renderer.render({ scene: mesh });
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      observer?.disconnect();
      programRef.current = null;
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
