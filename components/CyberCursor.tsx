"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "project" | "button" | "certificate" | "link" | "hidden";

interface TrailNode {
  x: number;
  y: number;
  age: number;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  color: string;
}

interface PooledBinary {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: "0" | "1";
  life: number;
  decay: number;
  color: string;
}

interface PooledSpark {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  color: string;
}

interface PooledRipple {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  life: number;
}

const PARTICLE_POOL_SIZE = 160;
const BINARY_POOL_SIZE = 22;
const SPARK_POOL_SIZE = 32;
const RIPPLE_POOL_SIZE = 8;
const RIBBON_MAX = 28;

const PALETTE_RGB = [
  "0, 229, 255", // neon cyan
  "23, 107, 255", // electric blue
  "117, 69, 255", // deep violet
  "224, 242, 254", // subtle white highlight
];

/**
 * CYBER NOIR — Enhanced Multi-Layered Futuristic Cybersecurity Cursor
 * Uses object pooling, additive light blending, quadratic Bezier energy trails,
 * magnetic/burst particle physics, circuit connections, binary digits (0/1),
 * holographic sparks, click ripples, and fast-sweep digital glitch arcs.
 * Strictly pointer-events-none, disabled on touch devices, respects prefers-reduced-motion.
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    // ---------------- Pre-Allocated Object Pools (Zero GC Spikes) ----------------
    const particles: PooledParticle[] = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 1,
      life: 0,
      decay: 0.02,
      color: PALETTE_RGB[0],
    }));

    const binaries: PooledBinary[] = Array.from({ length: BINARY_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      char: "0",
      life: 0,
      decay: 0.018,
      color: PALETTE_RGB[0],
    }));

    const sparks: PooledSpark[] = Array.from({ length: SPARK_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      decay: 0.055,
      color: PALETTE_RGB[3],
    }));

    const ripples: PooledRipple[] = Array.from({ length: RIPPLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 6,
      life: 0,
    }));

    const ribbon: TrailNode[] = [];
    let pIdx = 0;
    let bIdx = 0;
    let sIdx = 0;
    let rIdx = 0;

    const spawnParticle = (x: number, y: number, vx: number, vy: number) => {
      const p = particles[pIdx];
      pIdx = (pIdx + 1) % PARTICLE_POOL_SIZE;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.size = 0.75 + Math.random() * 1.1; // Delicate glowing micro-particles
      p.life = 1;
      p.decay = 0.014 + Math.random() * 0.015;
      p.color = PALETTE_RGB[Math.floor(Math.random() * PALETTE_RGB.length)];
    };

    const spawnBinary = (x: number, y: number) => {
      const b = binaries[bIdx];
      bIdx = (bIdx + 1) % BINARY_POOL_SIZE;
      b.active = true;
      b.x = x + (Math.random() - 0.5) * 20;
      b.y = y + (Math.random() - 0.5) * 20;
      b.vx = (Math.random() - 0.5) * 0.45;
      b.vy = -0.6 - Math.random() * 0.65;
      b.char = Math.random() > 0.5 ? "1" : "0";
      b.life = 1;
      b.decay = 0.015 + Math.random() * 0.012;
      b.color = Math.random() > 0.32 ? PALETTE_RGB[0] : PALETTE_RGB[2];
    };

    const spawnSpark = (x: number, y: number, angle: number, power: number) => {
      const s = sparks[sIdx];
      sIdx = (sIdx + 1) % SPARK_POOL_SIZE;
      const spread = angle + Math.PI + (Math.random() - 0.5) * 1.5;
      const mag = (1.5 + Math.random() * 2.5) * power;
      s.active = true;
      s.x = x;
      s.y = y;
      s.vx = Math.cos(spread) * mag;
      s.vy = Math.sin(spread) * mag;
      s.size = 2.8 + Math.random() * 3.0;
      s.life = 1;
      s.decay = 0.045 + Math.random() * 0.03;
      s.color = Math.random() > 0.4 ? PALETTE_RGB[3] : PALETTE_RGB[0];
    };

    const spawnRipple = (x: number, y: number) => {
      const r = ripples[rIdx];
      rIdx = (rIdx + 1) % RIPPLE_POOL_SIZE;
      r.active = true;
      r.x = x;
      r.y = y;
      r.radius = 6;
      r.life = 1;
    };

    // ---------------- Pointer & Inertia State ----------------
    let mx = -200;
    let my = -200;
    let prevMx = -200;
    let prevMy = -200;
    let ix = -200;
    let iy = -200;
    let ox = -200;
    let oy = -200;
    let gx = -200;
    let gy = -200;
    let speed = 0;
    let inside = false;
    let sweep = 0;
    let distSinceBinary = 0;
    let glitchTimer = 0;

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
      prevMx = inside ? mx : e.clientX;
      prevMy = inside ? my : e.clientY;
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

      const dx = mx - prevMx;
      const dy = my - prevMy;
      const stepDist = Math.hypot(dx, dy);
      speed = Math.min(85, speed * 0.35 + stepDist * 0.65);

      if (stepDist > 1.5) {
        ribbon.unshift({ x: mx, y: my, age: 0 });
        if (ribbon.length > RIBBON_MAX) ribbon.pop();
      }

      const angle = Math.atan2(dy, dx);

      // Interpolated stream of delicate glowing cyber micro-particles
      if (stepDist > 1.2) {
        const count = Math.min(6, Math.max(2, Math.floor(stepDist / 6)));
        for (let k = 0; k < count; k++) {
          const t = count > 1 ? k / count : 0;
          const sx = prevMx + dx * t + (Math.random() - 0.5) * 4.5;
          const sy = prevMy + dy * t + (Math.random() - 0.5) * 4.5;
          const burst = stepDist > 24 ? 1.5 : 0.48;
          const spread = (Math.random() - 0.5) * 1.65 * burst;
          const vx = -dx * 0.032 + Math.cos(angle + Math.PI / 2) * spread;
          const vy = -dy * 0.032 + Math.sin(angle + Math.PI / 2) * spread;
          spawnParticle(sx, sy, vx, vy);
        }
      }

      if (stepDist > 24) {
        spawnSpark(mx, my, angle, Math.min(1.6, stepDist / 26));
      }
      if (stepDist > 38) {
        glitchTimer = 1.0;
      }

      distSinceBinary += stepDist;
      if (distSinceBinary > 88) {
        distSinceBinary = 0;
        spawnBinary(mx, my);
      }
    };

    const onLeave = () => {
      inside = false;
      speed = 0;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setPressed(true);
      spawnRipple(e.clientX, e.clientY);
      for (let i = 0; i < 6; i++) {
        spawnSpark(e.clientX, e.clientY, (Math.PI * 2 * i) / 6, 1.0);
      }
    };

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
      speed *= 0.9;
      sweep = (sweep + 0.032) % (Math.PI * 2);
      glitchTimer = Math.max(0, glitchTimer - 0.1);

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
        // Additive blending makes cyan, electric blue & violet merge like real light!
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // 1. Multi-Pass Smooth Quadratic-Bezier Flowing Energy Trail
        if (ribbon.length > 2) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (let i = 0; i < ribbon.length - 2; i++) {
            const p0 = ribbon[i];
            const p1 = ribbon[i + 1];
            const p2 = ribbon[i + 2];
            p0.age += 0.042;
            const ratio = 1 - i / ribbon.length;
            const fade = Math.max(0, ratio * (1 - p0.age * 0.72));
            if (fade <= 0.01) continue;

            const mid1x = (p0.x + p1.x) * 0.5;
            const mid1y = (p0.y + p1.y) * 0.5;
            const mid2x = (p1.x + p2.x) * 0.5;
            const mid2y = (p1.y + p2.y) * 0.5;

            // Smooth color transition: neon cyan -> electric blue -> deep violet
            const r = Math.round(0 + (1 - ratio) * 117);
            const g = Math.round(229 * ratio + 69 * (1 - ratio));
            const b = 255;

            // Outer soft energy bloom pass
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(fade * 0.16).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.2, ratio * 7.5);
            ctx.beginPath();
            ctx.moveTo(mid1x, mid1y);
            ctx.quadraticCurveTo(p1.x, p1.y, mid2x, mid2y);
            ctx.stroke();

            // Mid vivid flowing electric-blue strand
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(fade * 0.36).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, ratio * 2.4);
            ctx.beginPath();
            ctx.moveTo(mid1x, mid1y);
            ctx.quadraticCurveTo(p1.x, p1.y, mid2x, mid2y);
            ctx.stroke();

            // Whisper-sharp white core near cursor tip
            if (i < 7) {
              ctx.strokeStyle = `rgba(224, 242, 254, ${(fade * 0.45).toFixed(3)})`;
              ctx.lineWidth = Math.max(0.35, ratio * 0.9);
              ctx.beginPath();
              ctx.moveTo(mid1x, mid1y);
              ctx.quadraticCurveTo(p1.x, p1.y, mid2x, mid2y);
              ctx.stroke();
            }
          }
          while (ribbon.length > 0 && ribbon[ribbon.length - 1].age > 1.38) {
            ribbon.pop();
          }
        }

        // 2. Radar Sweep Sector + Refined Glitch Echo Arcs on Rapid Sweeps
        if (visible) {
          const r =
            modeRef.current === "project"
              ? 40
              : modeRef.current === "certificate"
              ? 38
              : 24;
          ctx.save();
          ctx.translate(ox, oy);
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
          grad.addColorStop(0, "rgba(0,229,255,0)");
          grad.addColorStop(1, "rgba(56,189,248,0.18)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, sweep, sweep + 0.9);
          ctx.closePath();
          ctx.fill();

          if (glitchTimer > 0.08) {
            const jx = (Math.random() - 0.5) * 7 * glitchTimer;
            ctx.strokeStyle = `rgba(0, 229, 255, ${(glitchTimer * 0.48).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(jx, -1, r + 6, sweep, sweep + 1.15);
            ctx.stroke();

            ctx.strokeStyle = `rgba(117, 69, 255, ${(glitchTimer * 0.42).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(-jx, 1, r + 9, sweep + Math.PI, sweep + Math.PI + 0.95);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 3. Object-Pooled Magnetic/Burst Micro-Particles with Soft Light Halos
        const activeIndices: number[] = [];
        for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
          const p = particles[i];
          if (!p.active) continue;

          if (inside) {
            const dx = mx - p.x;
            const dy = my - p.y;
            const d = Math.hypot(dx, dy);
            if (speed < 14 && d > 16 && d < 130) {
              // Gentle magnetic attraction when cursor glides slowly or pauses
              const pull = (1 - d / 130) * 0.062;
              p.vx += (dx / d) * pull;
              p.vy += (dy / d) * pull;
            } else if (speed > 22 && d < 90 && d > 0.01) {
              // Outward energy burst during rapid sweeps
              const push = (1 - d / 90) * 0.3;
              p.vx -= (dx / d) * push;
              p.vy -= (dy / d) * push;
            }
          }

          p.vx *= 0.945;
          p.vy *= 0.945;
          p.x += p.vx;
          p.y += p.vy;
          p.life -= p.decay;

          if (p.life <= 0) {
            p.active = false;
            continue;
          }
          activeIndices.push(i);

          const curSize = p.size * (0.35 + p.life * 0.65);

          // Soft ambient outer halo
          ctx.fillStyle = `rgba(${p.color}, ${(p.life * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, curSize * 3.1, 0, Math.PI * 2);
          ctx.fill();

          // Crisp luminous micro-dot core
          ctx.fillStyle = `rgba(${p.color}, ${(p.life * 0.92).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, curSize, 0, Math.PI * 2);
          ctx.fill();
        }

        // Delicate circuit-like connections between nearby trail particles
        ctx.lineWidth = 0.6;
        for (let a = 0; a < activeIndices.length; a++) {
          const pa = particles[activeIndices[a]];
          let linked = 0;
          for (let b = a + 1; b < activeIndices.length && linked < 2; b++) {
            const pb = particles[activeIndices[b]];
            const d = Math.hypot(pa.x - pb.x, pa.y - pb.y);
            if (d < 58 && d > 6) {
              const alpha = (1 - d / 58) * Math.min(pa.life, pb.life) * 0.28;
              ctx.strokeStyle = `rgba(${pa.color}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(pa.x, pa.y);
              ctx.lineTo(pb.x, pb.y);
              ctx.stroke();
              linked++;
            }
          }
        }

        // 4. Tiny Drifting Binary Digits (0 / 1)
        ctx.font = "600 9.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        for (let i = 0; i < BINARY_POOL_SIZE; i++) {
          const b = binaries[i];
          if (!b.active) continue;
          b.x += b.vx;
          b.y += b.vy;
          b.life -= b.decay;
          if (b.life <= 0) {
            b.active = false;
            continue;
          }
          ctx.fillStyle = `rgba(${b.color}, ${(b.life * 0.62).toFixed(3)})`;
          ctx.fillText(b.char, b.x, b.y);
        }

        // 5. Holographic Spark Micro-Bursts
        for (let i = 0; i < SPARK_POOL_SIZE; i++) {
          const s = sparks[i];
          if (!s.active) continue;
          s.vx *= 0.91;
          s.vy *= 0.91;
          s.x += s.vx;
          s.y += s.vy;
          s.life -= s.decay;
          if (s.life <= 0) {
            s.active = false;
            continue;
          }
          const sz = s.size * s.life;
          ctx.strokeStyle = `rgba(${s.color}, ${(s.life * 0.9).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(s.x - sz, s.y);
          ctx.lineTo(s.x + sz, s.y);
          ctx.moveTo(s.x, s.y - sz);
          ctx.lineTo(s.x, s.y + sz);
          ctx.stroke();
        }

        // 6. Click Expanding Ripples
        for (let i = 0; i < RIPPLE_POOL_SIZE; i++) {
          const rp = ripples[i];
          if (!rp.active) continue;
          rp.radius += 2.8;
          rp.life -= 0.04;
          if (rp.life <= 0) {
            rp.active = false;
            continue;
          }
          ctx.strokeStyle = `rgba(0, 229, 255, ${(rp.life * 0.56).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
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
        className="fixed left-0 top-0 h-[380px] w-[380px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            isProject || isCert
              ? "radial-gradient(circle, rgba(0,229,255,0.12) 0%, rgba(117,69,255,0.06) 38%, transparent 70%)"
              : "radial-gradient(circle, rgba(56,189,248,0.085) 0%, rgba(117,69,255,0.045) 38%, transparent 68%)",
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
              <span className="h-[5px] w-[5px] rounded-full bg-white shadow-[0_0_12px_rgba(0,229,255,0.95)]" />
              <span className="absolute h-3 w-3 rounded-full border border-cyan-300/65" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
