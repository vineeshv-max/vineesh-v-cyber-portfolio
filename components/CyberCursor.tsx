"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "project" | "button" | "certificate" | "link" | "hidden";

interface TrailDot {
  x: number;
  y: number;
  life: number;
  violet: boolean;
}

/**
 * CYBER NOIR — Signature Minimal Targeting Cursor
 * - Smooth requestAnimationFrame tracking with dual-layer inertia
 * - Minimal cyber targeting reticle, inner precision dot & outer radar ring
 * - Trail particles + ambient reactive glow halo on nearby interactive elements
 * - Automatically disabled on touch devices and prefers-reduced-motion
 */
export function CyberCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [pressed, setPressed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<CursorMode>("default");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noHover = window.matchMedia("(hover: none)").matches;
    if (!fine || reduced || noHover) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add("cyber-cursor-active");

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (canvas) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();

    let mx = -200;
    let my = -200;
    let ix = -200;
    let iy = -200;
    let ox = -200;
    let oy = -200;
    let gx = -200;
    let gy = -200;
    let lastX = -200;
    let lastY = -200;
    let inside = false;
    let sweep = 0;

    const trail: TrailDot[] = [];

    const resolveMode = (el: EventTarget | null): CursorMode => {
      if (!(el instanceof Element)) return "default";
      if (el.closest("input, textarea, select, [contenteditable='true']")) return "hidden";
      const explicit = el.closest("[data-cursor]")?.getAttribute("data-cursor");
      if (explicit === "project") return "project";
      if (explicit === "certificate") return "certificate";
      if (explicit === "button") return "button";
      if (explicit === "link") return "link";
      if (el.closest("button, [role='button']")) return "button";
      if (el.closest("a")) return "link";
      return "default";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!inside) {
        ix = mx;
        iy = my;
        ox = mx;
        oy = my;
        gx = mx;
        gy = my;
        inside = true;
      }
      const next = resolveMode(e.target);
      if (next !== modeRef.current) setMode(next);

      if (Math.hypot(mx - lastX, my - lastY) > 12 && trail.length < 28) {
        trail.push({ x: mx, y: my, life: 1, violet: trail.length % 3 === 0 });
        lastX = mx;
        lastY = my;
      }
    };

    const onLeave = () => {
      inside = false;
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    let rafId = 0;

    const tick = () => {
      ix += (mx - ix) * 0.42;
      iy += (my - iy) * 0.42;
      ox += (mx - ox) * 0.14;
      oy += (my - oy) * 0.14;
      gx += (mx - gx) * 0.08;
      gy += (my - gy) * 0.08;
      sweep = (sweep + 0.03) % (Math.PI * 2);

      const visible = inside && modeRef.current !== "hidden";

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${ix}px, ${iy}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = visible ? "1" : "0";
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0) translate(-50%, -50%)`;
        ringRef.current.style.opacity = visible ? "1" : "0";
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
        glowRef.current.style.opacity = visible ? "1" : "0";
      }

      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        if (visible) {
          // Subtle radar sweep sector around outer ring
          const r =
            modeRef.current === "project"
              ? 40
              : modeRef.current === "certificate"
              ? 38
              : 24;
          ctx.save();
          ctx.translate(ox, oy);
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
          grad.addColorStop(0, "rgba(34,211,238,0)");
          grad.addColorStop(1, "rgba(56,189,248,0.16)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, sweep, sweep + 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.life -= 0.045;
          if (p.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.fillStyle = p.violet
            ? `rgba(167,139,250,${(p.life * 0.42).toFixed(3)})`
            : `rgba(34,211,238,${(p.life * 0.48).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.1 + p.life * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove("cyber-cursor-active");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (!enabled) return null;

  const isProject = mode === "project";
  const isCert = mode === "certificate";
  const isBtn = mode === "button";
  const isLink = mode === "link";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Subtle atmospheric cursor glow halo */}
      <div
        ref={glowRef}
        className="fixed left-0 top-0 h-[360px] w-[360px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            isProject || isCert
              ? "radial-gradient(circle, rgba(34,211,238,0.11) 0%, rgba(124,58,237,0.05) 38%, transparent 70%)"
              : "radial-gradient(circle, rgba(56,189,248,0.075) 0%, rgba(124,58,237,0.035) 38%, transparent 68%)",
        }}
      />

      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Outer lagging radar ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 opacity-0 transition-opacity duration-200 will-change-transform"
      >
        <div
          className={`flex items-center justify-center transition-all duration-200 ${
            isProject
              ? "h-[82px] w-[82px] rounded-full border border-cyan-300/60 bg-cyan-400/[0.04] shadow-[0_0_28px_rgba(34,211,238,0.28)]"
              : isCert
              ? "h-[76px] w-[76px] rounded-2xl border border-sky-300/60 bg-sky-400/[0.04] shadow-[0_0_24px_rgba(56,189,248,0.26)]"
              : isBtn
              ? "h-[48px] w-[48px] rounded-full border border-cyan-200/80 bg-cyan-300/10 shadow-[0_0_22px_rgba(34,211,238,0.34)]"
              : isLink
              ? "h-[40px] w-[40px] rounded-full border border-white/55 bg-white/[0.04]"
              : "h-[36px] w-[36px] rounded-full border border-cyan-300/40"
          } ${pressed ? "scale-90" : "scale-100"}`}
        >
          {isProject && (
            <div className="h-[68px] w-[68px] animate-[spin_7s_linear_infinite] rounded-full border border-dashed border-cyan-200/45" />
          )}
          {isCert && (
            <div className="relative h-full w-full overflow-hidden rounded-2xl">
              <div className="absolute inset-x-1 top-0 h-[1.5px] animate-scan-line bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
            </div>
          )}
        </div>
        {(isProject || isCert) && (
          <div className="mt-1.5 text-center font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-cyan-200">
            {isProject ? "VIEW" : "SCAN"}
          </div>
        )}
      </div>

      {/* Minimal glowing targeting symbol & inner precision dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <div className={`transition-transform duration-150 ${pressed ? "scale-75" : "scale-100"}`}>
          {isProject || isCert ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2V7M12 17V22M2 12H7M17 12H22"
                stroke="#67e8f9"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="2" fill="#ffffff" />
            </svg>
          ) : (
            <div className="relative flex items-center justify-center">
              <span className="h-[5px] w-[5px] rounded-full bg-white shadow-[0_0_10px_rgba(34,211,238,0.95)]" />
              <span className="absolute h-3 w-3 rounded-full border border-cyan-300/60" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
