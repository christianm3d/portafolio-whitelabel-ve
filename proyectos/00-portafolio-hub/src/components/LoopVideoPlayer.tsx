"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

interface LoopVideoPlayerProps {
  src: string;
  poster: string;
  title: string;
}

interface SafariVideoElement extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
}

export function LoopVideoPlayer({ src, poster, title }: LoopVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    const video = videoRef.current as SafariVideoElement | null;
    if (!container) return;

    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
        return;
      }
      if (typeof container.requestFullscreen === "function") {
        await container.requestFullscreen();
        return;
      }
      if (video && typeof video.webkitEnterFullscreen === "function") {
        video.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection by browser policy
    }
  };

  return (
    <div ref={containerRef} className="relative h-full w-full bg-[var(--color-well)]">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        disablePictureInPicture
        className={`h-full w-full ${isFullscreen ? "object-contain" : "object-cover"}`}
      />

      <button
        type="button"
        onClick={() => void toggleFullscreen()}
        aria-label={
          isFullscreen
            ? `Salir de pantalla completa: ${title}`
            : `Ver en pantalla completa: ${title}`
        }
        title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        className="video-fs-btn absolute bottom-[var(--space-sm)] left-[var(--space-sm)] z-20"
      >
        {isFullscreen ? (
          <Minimize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Maximize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
