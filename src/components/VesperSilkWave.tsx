"use client";

import { useEffect, useRef } from "react";

/**
 * Bold Vesper-inspired flowing monochrome stippled silk ribbon wave + backlit silver aura.
 * Lightweight 2D Canvas (zero heavy video download, auto-pauses offscreen) tuned to
 * the darkroom silver-gelatin backlit aesthetic with rich volumetric ribbon bands,
 * double-stroke luminous silk filaments, and dense stippled grain highlights.
 */
export default function VesperSilkWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Deterministic darkroom silver dust + floating specular motes
    const stars = Array.from({ length: 120 }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const seed2 = (seed * 9301 + 49297) % 233280;
      return {
        x: seed / 233280,
        y: seed2 / 233280,
        r: 0.65 + (i % 4) * 0.45,
        phase: i * 0.65,
      };
    });

    // Pre-computed micro-jitter per grid cell for authentic darkroom grain texture
    const COLS = 92;
    const ROWS = 28;
    const jitter = new Float32Array((COLS + 1) * ROWS);
    for (let i = 0; i < jitter.length; i++) {
      const s = ((i * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      jitter[i] = (s - 0.5) * 4.5;
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    function waveY(
      cn: number,
      rn: number,
      t: number,
      centerY: number,
      ampY: number,
      diagTilt: number
    ) {
      const depthBias = rn - 0.5;
      const wave1 = Math.sin(cn * 5.0 - t * 1.85 + rn * 2.35);
      const wave2 = Math.cos(cn * 2.9 + t * 1.25 - rn * 3.1);
      const wave3 = Math.sin(cn * 8.2 - t * 2.4 + rn * 1.4) * 0.14;
      const twist = Math.sin(cn * 2.6 - t * 0.95) * depthBias * 185;
      return (
        centerY +
        (cn - 0.5) * diagTilt +
        (wave1 * 0.64 + wave2 * 0.28 + wave3) * ampY +
        twist +
        depthBias * 135
      );
    }

    function render(timeMs: number) {
      if (!ctx) return;
      const t = timeMs * 0.00072;

      ctx.clearRect(0, 0, width, height);

      // 1. Intense backlit silver-gelatin atmospheric bloom (bird moodboard glow)
      const driftX = Math.sin(t * 0.6) * width * 0.05;
      const driftY = Math.cos(t * 0.5) * height * 0.04;
      const glow = ctx.createRadialGradient(
        width * 0.55 + driftX,
        height * 0.44 + driftY,
        12,
        width * 0.55 + driftX,
        height * 0.44 + driftY,
        Math.max(width, height) * 0.62
      );
      glow.addColorStop(0, "rgba(255, 255, 255, 0.24)");
      glow.addColorStop(0.32, "rgba(220, 220, 232, 0.12)");
      glow.addColorStop(0.68, "rgba(140, 140, 155, 0.04)");
      glow.addColorStop(1, "rgba(7, 7, 9, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 2. Luminous darkroom silver dust particles
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = 0.12 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.6 + s.phase));
        ctx.fillStyle = `rgba(248, 248, 252, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const centerY = height * 0.52;
      const spanX = width * 1.2;
      const startX = -width * 0.1;
      const ampY = Math.min(height * 0.28, 215);
      const diagTilt = -height * 0.24;

      // 3. Thick volumetric translucent silk ribbon sheets (gives unmistakable Vesper body)
      const sheetBands: [number, number, number][] = [
        [0.08, 0.42, 0.15],
        [0.26, 0.68, 0.22],
        [0.52, 0.92, 0.14],
      ];

      for (const [rStart, rEnd, opacity] of sheetBands) {
        ctx.beginPath();
        for (let c = 0; c <= COLS; c += 2) {
          const cn = c / COLS;
          const x = startX + cn * spanX;
          const y = waveY(cn, rStart, t, centerY, ampY, diagTilt);
          if (c === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let c = COLS; c >= 0; c -= 2) {
          const cn = c / COLS;
          const x = startX + cn * spanX;
          const y = waveY(cn, rEnd, t, centerY, ampY, diagTilt);
          ctx.lineTo(x, y);
        }
        ctx.closePath();

        const ribbonGrad = ctx.createLinearGradient(
          0,
          centerY - ampY,
          width,
          centerY + ampY
        );
        ribbonGrad.addColorStop(0, `rgba(244, 244, 248, ${(opacity * 0.2).toFixed(3)})`);
        ribbonGrad.addColorStop(0.35, `rgba(255, 255, 255, ${opacity.toFixed(3)})`);
        ribbonGrad.addColorStop(0.65, `rgba(230, 230, 242, ${(opacity * 1.15).toFixed(3)})`);
        ribbonGrad.addColorStop(1, `rgba(244, 244, 248, ${(opacity * 0.18).toFixed(3)})`);
        ctx.fillStyle = ribbonGrad;
        ctx.fill();
      }

      // 4. Bold double-stroke luminous silk filaments + dense stippled silver grains
      for (let r = 0; r < ROWS; r++) {
        const rn = r / (ROWS - 1);
        const depthBias = rn - 0.5;
        const centerWeight = Math.max(0, 1 - Math.abs(depthBias) * 1.75);

        // Draw luminous silk contour lines every 2 rows
        if (r % 2 === 0) {
          ctx.beginPath();
          for (let c = 0; c <= COLS; c += 2) {
            const cn = c / COLS;
            const x = startX + cn * spanX;
            const y = waveY(cn, rn, t, centerY, ampY, diagTilt);
            if (c === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          // Outer soft bloom stroke
          const glowAlpha = 0.04 + centerWeight * 0.11;
          ctx.strokeStyle = `rgba(244, 244, 250, ${glowAlpha.toFixed(3)})`;
          ctx.lineWidth = 4.5 + centerWeight * 3.5;
          ctx.stroke();

          // Inner crisp silver filament core
          const coreAlpha = 0.09 + centerWeight * 0.34;
          ctx.strokeStyle = `rgba(255, 255, 255, ${coreAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.9 + centerWeight * 1.15;
          ctx.stroke();
        }

        // Dense stippled silver-gelatin grain dots along the flowing silk surface
        for (let c = 0; c <= COLS; c++) {
          const cn = c / COLS;
          const x = startX + cn * spanX;
          const y =
            waveY(cn, rn, t, centerY, ampY, diagTilt) +
            jitter[r * (COLS + 1) + c];

          const edgeFade = Math.sin(cn * Math.PI);
          const crest = 0.5 + 0.5 * Math.cos(cn * 5.0 - t * 1.85 + rn * 2.35);
          const alpha =
            Math.max(0, edgeFade) *
            Math.max(0.14, centerWeight) *
            (0.26 + crest * 0.72);

          if (alpha < 0.04) continue;

          const size = 1.15 + crest * 1.95 * (0.65 + centerWeight * 0.5);
          ctx.fillStyle = `rgba(252, 252, 255, ${Math.min(0.95, alpha).toFixed(3)})`;
          ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
        }
      }
    }

    if (reducedMotion) {
      render(2800);
    } else {
      const loop = (now: number) => {
        if (isVisible) render(now);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-100"
    />
  );
}
