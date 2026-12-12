"use client";

import { useEffect, useRef } from "react";
import { Color, Mesh, Program, Renderer, Triangle } from "ogl";
import type { HubTheme } from "./types";

interface OglPrismBackgroundProps {
  theme: HubTheme;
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
  uniform vec3 uWaveA;
  uniform vec3 uWaveB;
  uniform vec3 uWaveC;
  uniform float uStrength;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

    float t = uTime * 0.28;

    // Gentle cursor field (subtle gravitational bend on silk ribbons)
    float distMouse = length(p - m);
    float mousePull = exp(-distMouse * 2.4) * 0.16;

    // Flowing silk wave interference
    float w1 = sin(p.x * 2.4 + t + sin(p.y * 1.8 - t * 0.7) + mousePull * 2.0);
    float w2 = cos(p.y * 2.8 - t * 0.85 + cos(p.x * 2.1 + t * 0.55) - mousePull * 1.6);
    float ribbon = sin((p.x * 1.5 - p.y * 1.2) * 2.6 + w1 * 0.85 + w2 * 0.65 + t * 0.5);

    float bandA = smoothstep(-0.35, 0.95, w1 * 0.5 + ribbon * 0.5);
    float bandB = smoothstep(-0.25, 0.95, w2 * 0.5 - ribbon * 0.45);
    float sheen = pow(clamp(0.5 + 0.5 * sin(ribbon * 2.2 + distMouse * 2.0 - t), 0.0, 1.0), 3.0);

    vec3 col = uBase;
    col = mix(col, uWaveA, bandA * uStrength * 0.58);
    col = mix(col, uWaveB, bandB * uStrength * 0.46);
    col = mix(col, uWaveC, sheen * uStrength * 0.36 + mousePull * uStrength * 0.65);

    // Subtle filmic dither to prevent gradient banding
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    col += grain * 0.012;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function getPalette(theme: HubTheme) {
  if (theme === "dark") {
    return {
      base: new Color("#0f1119"),
      waveA: new Color("#293463"),
      waveB: new Color("#193e47"),
      waveC: new Color("#98a8f2"),
      strength: 0.76,
    };
  }
  return {
    base: new Color("#f6f8fb"),
    waveA: new Color("#dce8fa"),
    waveB: new Color("#d5eef2"),
    waveC: new Color("#8baae6"),
    strength: 0.52,
  };
}

export function OglPrismBackground({ theme }: OglPrismBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const programRef = useRef<Program | null>(null);
  const themeRef = useRef<HubTheme>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const program = programRef.current;
    if (!program) return;
    const pal = getPalette(theme);
    program.uniforms.uBase.value = pal.base;
    program.uniforms.uWaveA.value = pal.waveA;
    program.uniforms.uWaveB.value = pal.waveB;
    program.uniforms.uWaveC.value = pal.waveC;
    program.uniforms.uStrength.value = pal.strength;
  }, [theme]);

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
    const pal = getPalette(themeRef.current);

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [container.clientWidth || 1, container.clientHeight || 1] },
        uMouse: { value: [0.5, 0.45] },
        uBase: { value: pal.base },
        uWaveA: { value: pal.waveA },
        uWaveB: { value: pal.waveB },
        uWaveC: { value: pal.waveC },
        uStrength: { value: pal.strength },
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

    const targetMouse = { x: 0.5, y: 0.45 };
    const currentMouse = { x: 0.5, y: 0.45 };
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const handlePointerMove = (event: PointerEvent) => {
      if (!finePointer) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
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
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06;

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
