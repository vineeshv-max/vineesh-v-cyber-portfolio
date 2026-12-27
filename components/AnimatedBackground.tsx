"use client";

import { useEffect, useRef } from "react";

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  violet: boolean;
}

interface DataStream {
  col: number;
  y: number;
  speed: number;
  chars: string[];
  alpha: number;
}

interface SignalPulse {
  x: number;
  y: number;
  horizontal: boolean;
  speed: number;
  length: number;
  alpha: number;
  violet: boolean;
}

interface CyberOrbit {
  radiusFactor: number;
  speed: number;
  angle: number;
  tiltX: number; // elliptical squash
  rotation: number; // ring tilt angle
  color: "cyan" | "blue" | "violet";
  dashed: boolean;
  satellites: Array<{
    offset: number;
    size: number;
    shape: "diamond" | "hex" | "ring" | "dot";
    hasMoon?: boolean;
    label?: string;
  }>;
}

const HEX_GLYPHS = ["0", "1", "A", "B", "C", "D", "E", "F", "7", "9", "X", "4", "2", "8"];

const COLOR_MAP = {
  cyan: "34, 211, 238",
  blue: "56, 189, 248",
  violet: "167, 139, 250",
};

/**
 * CYBER NOIR — Interactive Cyber Solar Orbital System & Moving Background
 * Runs seamlessly on every page (/, /blog, /projects/[slug], /admin):
 * - Interactive Holographic Cyber Solar System:
 *   - Pulsing encrypted digital core + rotating shield facets
 *   - 5 concentric tilted orbital rings with degree ticks & dashed telemetry arcs
 *   - Orbiting cyber nodes (diamonds, hexagons, satellite moons) with light trails
 *   - REAL MOUSE REACTIVITY: moving your mouse around the system smoothly tilts
 *     the orbital plane, accelerates spin velocity, illuminates rings near the cursor,
 *     and snaps live cyan telemetry link beams to the closest orbiting nodes!
 * - Plus subtle drifting hex streams, grid signal pulses, radar scanline, & packet web.
 */
export function AnimatedBackground({
  showSphere = true,
  intensity = "normal",
}: {
  showSphere?: boolean;
  intensity?: "normal" | "subtle";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const mult = intensity === "subtle" ? 0.72 : 1;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Cyber Solar System orbital blueprint (5 concentric tilted cyber rings)
    const orbits: CyberOrbit[] = [
      {
        radiusFactor: 0.34,
        speed: 0.014,
        angle: 0.4,
        tiltX: 0.42,
        rotation: -0.24,
        color: "cyan",
        dashed: false,
        satellites: [
          { offset: 0, size: 4.5, shape: "diamond" },
          { offset: Math.PI, size: 3.2, shape: "dot" },
        ],
      },
      {
        radiusFactor: 0.56,
        speed: -0.0095,
        angle: 1.9,
        tiltX: 0.38,
        rotation: 0.18,
        color: "blue",
        dashed: true,
        satellites: [
          { offset: 0.2, size: 6.2, shape: "hex", hasMoon: true, label: "SEC" },
          { offset: 2.3, size: 4.2, shape: "ring" },
          { offset: 4.4, size: 3.4, shape: "dot" },
        ],
      },
      {
        radiusFactor: 0.78,
        speed: 0.0062,
        angle: 3.1,
        tiltX: 0.46,
        rotation: -0.14,
        color: "violet",
        dashed: false,
        satellites: [
          { offset: 0.8, size: 6.8, shape: "ring", hasMoon: true, label: "AI" },
          { offset: 3.9, size: 5.2, shape: "diamond" },
        ],
      },
      {
        radiusFactor: 1.0,
        speed: -0.0042,
        angle: 0.9,
        tiltX: 0.34,
        rotation: 0.28,
        color: "cyan",
        dashed: true,
        satellites: [
          { offset: 0, size: 7.4, shape: "hex", hasMoon: true, label: "SYS" },
          { offset: 2.1, size: 4.8, shape: "diamond" },
          { offset: 4.3, size: 5.5, shape: "ring" },
        ],
      },
      {
        radiusFactor: 1.24,
        speed: 0.0028,
        angle: 2.4,
        tiltX: 0.4,
        rotation: -0.32,
        color: "blue",
        dashed: true,
        satellites: [
          { offset: 1.1, size: 5.2, shape: "diamond", label: "NET" },
          { offset: 4.2, size: 4.2, shape: "dot" },
        ],
      },
    ];

    // Background drifting packet web
    const nodeCount = isMobile ? 16 : 34;
    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.32,
      r: 1.1 + Math.random() * 1.4,
      alpha: (0.22 + Math.random() * 0.34) * mult,
      violet: i % 4 === 0,
    }));

    // Subtle drifting hex streams
    const streamCount = isMobile ? 6 : 14;
    const streams: DataStream[] = Array.from({ length: streamCount }, (_, i) => {
      const len = 5 + Math.floor(Math.random() * 6);
      return {
        col: ((i + 0.5) / streamCount) * width + (Math.random() - 0.5) * 38,
        y: Math.random() * height,
        speed: 0.4 + Math.random() * 0.75,
        chars: Array.from(
          { length: len },
          () => HEX_GLYPHS[Math.floor(Math.random() * HEX_GLYPHS.length)]
        ),
        alpha: (0.048 + Math.random() * 0.065) * mult,
      };
    });

    // Traveling grid signal pulses
    const pulseCount = isMobile ? 4 : 9;
    const spawnPulse = (): SignalPulse => {
      const horizontal = Math.random() > 0.45;
      const lane = Math.floor(Math.random() * 18) * 64;
      const forward = Math.random() > 0.35;
      return {
        x: horizontal ? (forward ? -120 : width + 120) : (lane % Math.max(width, 64)),
        y: horizontal ? (lane % Math.max(height, 64)) : (forward ? -120 : height + 120),
        horizontal,
        speed: (1.3 + Math.random() * 1.9) * (forward ? 1 : -1),
        length: 65 + Math.random() * 85,
        alpha: (0.22 + Math.random() * 0.22) * mult,
        violet: Math.random() > 0.68,
      };
    };
    const pulses: SignalPulse[] = Array.from({ length: pulseCount }, spawnPulse);

    // Track mouse position & angular sweep for reactive solar spin
    let mouseX = width * 0.68;
    let mouseY = height * 0.48;
    let mouseActive = false;
    let prevAngle = 0;
    let spinBoost = 0; // smoothly decays back to 0
    let smoothMx = mouseX;
    let smoothMy = mouseY;
    let tiltOffsetX = 0;
    let tiltOffsetY = 0;
    let scrollY = window.scrollY;

    const getCoreCenter = () => ({
      cx: isMobile ? width * 0.5 : width * 0.68,
      cy: isMobile ? height * 0.5 : height * 0.5,
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      mouseActive = true;

      // Detect circular mouse movement around the Cyber Solar Core to spin it interactively!
      const { cx, cy } = getCoreCenter();
      const dx = mouseX - cx;
      const dy = mouseY - cy;
      const dist = Math.hypot(dx, dy);
      const currAngle = Math.atan2(dy, dx);
      let delta = currAngle - prevAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      prevAngle = currAngle;

      if (dist < 460 && Math.abs(delta) < 0.8) {
        // Swirl the orbits smoothly in the direction the visitor circles the mouse!
        spinBoost = Math.max(-4.5, Math.min(4.5, spinBoost + delta * 1.9));
      }
    };

    const onPointerLeave = () => {
      mouseActive = false;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    const drawHex = (x: number, y: number, r: number, rot = 0) => {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = rot + (Math.PI / 3) * k;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    let coreRot = 0;
    let scanY = 0;
    let packetPhase = 0;
    let frame = 0;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;
      packetPhase = (packetPhase + 0.011) % 1;

      // Smooth mouse inertia & decay
      smoothMx += (mouseX - smoothMx) * 0.08;
      smoothMy += (mouseY - smoothMy) * 0.08;
      spinBoost *= 0.965; // smooth momentum coasting!

      const { cx: baseCx, cy: baseCy } = getCoreCenter();
      const targetTiltX = mouseActive ? ((smoothMx - baseCx) / width) * 0.28 : 0;
      const targetTiltY = mouseActive ? ((smoothMy - baseCy) / height) * 0.22 : 0;
      tiltOffsetX += (targetTiltX - tiltOffsetX) * 0.06;
      tiltOffsetY += (targetTiltY - tiltOffsetY) * 0.06;

      // A. Subtle radar scanline sweeping top to bottom
      scanY = (scanY + 0.58) % (height + 160);
      const lineY = scanY - 80;
      const scanGrad = ctx.createLinearGradient(0, lineY - 34, 0, lineY + 2);
      scanGrad.addColorStop(0, "rgba(34,211,238,0)");
      scanGrad.addColorStop(1, `rgba(34,211,238,${(0.055 * mult).toFixed(3)})`);
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, lineY - 34, width, 36);
      ctx.strokeStyle = `rgba(56,189,248,${(0.11 * mult).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(width, lineY);
      ctx.stroke();

      // B. Traveling cyber grid signal pulses
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        const rgb = p.violet ? "167,139,250" : "34,211,238";
        if (p.horizontal) {
          p.x += p.speed;
          if (p.x > width + 220 || p.x < -220) {
            pulses[i] = spawnPulse();
            continue;
          }
          const x0 = p.speed > 0 ? p.x - p.length : p.x + p.length;
          const g = ctx.createLinearGradient(x0, p.y, p.x, p.y);
          g.addColorStop(0, `rgba(${rgb},0)`);
          g.addColorStop(1, `rgba(${rgb},${p.alpha.toFixed(3)})`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x0, p.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.fillStyle = `rgba(224,242,254,${(p.alpha * 1.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.y += p.speed;
          if (p.y > height + 220 || p.y < -220) {
            pulses[i] = spawnPulse();
            continue;
          }
          const y0 = p.speed > 0 ? p.y - p.length : p.y + p.length;
          const g = ctx.createLinearGradient(p.x, y0, p.x, p.y);
          g.addColorStop(0, `rgba(${rgb},0)`);
          g.addColorStop(1, `rgba(${rgb},${p.alpha.toFixed(3)})`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(p.x, y0);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.fillStyle = `rgba(224,242,254,${(p.alpha * 1.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // C. Whisper-subtle drifting hex/binary telemetry streams
      ctx.font = "11px 'JetBrains Mono', monospace";
      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        s.y += s.speed;
        if (s.y - s.chars.length * 16 > height) {
          s.y = -20;
          s.col = ((i + 0.5) / streamCount) * width + (Math.random() - 0.5) * 38;
        }
        if (frame % 26 === 0 && i % 2 === frame % 2) {
          s.chars[Math.floor(Math.random() * s.chars.length)] =
            HEX_GLYPHS[Math.floor(Math.random() * HEX_GLYPHS.length)];
        }
        for (let j = 0; j < s.chars.length; j++) {
          const cy = s.y - j * 16;
          if (cy < -16 || cy > height + 16) continue;
          const fade = 1 - j / s.chars.length;
          ctx.fillStyle =
            j === 0
              ? `rgba(186,230,253,${(s.alpha * 1.8).toFixed(3)})`
              : `rgba(34,211,238,${(s.alpha * fade).toFixed(3)})`;
          ctx.fillText(s.chars[j], s.col, cy);
        }
      }

      // D. Live moving network mesh + racing packets
      const linkDist = isMobile ? 115 : 150;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        ctx.fillStyle = a.violet
          ? `rgba(167,139,250,${a.alpha.toFixed(3)})`
          : `rgba(56,189,248,${a.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const lineAlpha = (1 - d / linkDist) * 0.14 * mult;
            ctx.strokeStyle =
              (i + j) % 7 === 0
                ? `rgba(139,92,246,${lineAlpha.toFixed(3)})`
                : `rgba(34,211,238,${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if ((i + j) % 13 === 0) {
              const t = (packetPhase + i * 0.13) % 1;
              ctx.fillStyle = `rgba(224,242,254,${(lineAlpha * 3.1).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // =========================================================================
      // E. SIGNATURE INTERACTIVE CYBER SOLAR SYSTEM (spinning + mouse-reactive!)
      // =========================================================================
      if (showSphere) {
        const cx = baseCx + (mouseActive ? tiltOffsetX * 95 : 0);
        const cy = baseCy + (mouseActive ? tiltOffsetY * 75 : 0) - Math.min(scrollY * 0.04, 48);
        const baseRadius = isMobile
          ? Math.min(width * 0.36, 175)
          : Math.min(width * 0.22, height * 0.36, 285);

        const mouseDistToCore = mouseActive ? Math.hypot(smoothMx - cx, smoothMy - cy) : 9999;
        const proximity = Math.max(0, Math.min(1, 1 - mouseDistToCore / (baseRadius * 1.9)));
        const solarAlpha = (0.72 + proximity * 0.34) * mult;

        coreRot += 0.008 + Math.abs(spinBoost) * 0.014;

        // 1. Central Solar Core glow ("Cyber Sun")
        const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseRadius * 0.42);
        coreGlow.addColorStop(0, `rgba(224, 242, 254, ${(0.38 * solarAlpha).toFixed(3)})`);
        coreGlow.addColorStop(0.28, `rgba(34, 211, 238, ${(0.24 * solarAlpha).toFixed(3)})`);
        coreGlow.addColorStop(0.62, `rgba(124, 58, 237, ${(0.1 * solarAlpha).toFixed(3)})`);
        coreGlow.addColorStop(1, "rgba(2, 4, 10, 0)");
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 0.42, 0, Math.PI * 2);
        ctx.fill();

        // Rotating inner encrypted hexagon core shells
        ctx.strokeStyle = `rgba(103, 232, 249, ${(0.48 * solarAlpha).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        drawHex(cx, cy, 24 + proximity * 4, coreRot);
        ctx.stroke();

        ctx.strokeStyle = `rgba(167, 139, 250, ${(0.42 * solarAlpha).toFixed(3)})`;
        ctx.lineWidth = 1;
        drawHex(cx, cy, 15 + proximity * 2.5, -coreRot * 1.6);
        ctx.stroke();

        // Core center energy spark
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.88 * solarAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.6 + proximity * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Degree ticks ring around core
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(coreRot * 0.25);
        for (let t = 0; t < 36; t++) {
          const a = (t / 36) * Math.PI * 2;
          const r1 = baseRadius * 0.22;
          const r2 = t % 3 === 0 ? r1 + 9 : r1 + 4;
          ctx.strokeStyle =
            t % 3 === 0
              ? `rgba(34,211,238,${(0.42 * solarAlpha).toFixed(3)})`
              : `rgba(148,163,184,${(0.2 * solarAlpha).toFixed(3)})`;
          ctx.lineWidth = t % 3 === 0 ? 1.1 : 0.7;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();

        const liveSatellitePositions: Array<{ x: number; y: number; color: string; label?: string }> = [];

        // 2. Concentric Tilted Cyber Orbits + Orbiting Satellites + Light Trails
        for (let i = 0; i < orbits.length; i++) {
          const orbit = orbits[i];
          const rgb = COLOR_MAP[orbit.color];
          const rx = baseRadius * orbit.radiusFactor;
          const squash = Math.max(0.22, Math.min(0.75, orbit.tiltX + tiltOffsetY * 0.35));
          const ry = rx * squash;
          const rot = orbit.rotation + tiltOffsetX * 0.55;

          // Spin responds directly to mouse circling velocity!
          orbit.angle += orbit.speed * (1 + proximity * 0.55) + spinBoost * 0.012 * (i % 2 === 0 ? 1 : -0.75);

          // Draw full subtle orbital ellipse track
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.strokeStyle = `rgba(${rgb}, ${((0.18 + proximity * 0.16) * solarAlpha).toFixed(3)})`;
          ctx.lineWidth = orbit.dashed ? 0.9 : 1.15;
          if (orbit.dashed) ctx.setLineDash([5, 8]);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          const cosR = Math.cos(rot);
          const sinR = Math.sin(rot);

          // Draw orbiting cyber satellites & sweeping energy trails
          for (const sat of orbit.satellites) {
            const theta = orbit.angle + sat.offset;
            const localX = Math.cos(theta) * rx;
            const localY = Math.sin(theta) * ry;
            const sx = cx + localX * cosR - localY * sinR;
            const sy = cy + localX * sinR + localY * cosR;

            // Orbital comet trail arc behind satellite
            const trailDir = orbit.speed >= 0 ? -1 : 1;
            ctx.beginPath();
            for (let step = 0; step <= 14; step++) {
              const tAngle = theta + trailDir * step * 0.045;
              const tx = Math.cos(tAngle) * rx;
              const ty = Math.sin(tAngle) * ry;
              const wx = cx + tx * cosR - ty * sinR;
              const wy = cy + tx * sinR + ty * cosR;
              if (step === 0) ctx.moveTo(wx, wy);
              else ctx.lineTo(wx, wy);
            }
            ctx.strokeStyle = `rgba(${rgb}, ${((0.28 + proximity * 0.2) * solarAlpha).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Subtle depth shading (front brighter than back)
            const depthBoost = 0.65 + ((Math.sin(theta) + 1) / 2) * 0.5;
            const alpha = Math.min(1, solarAlpha * depthBoost);

            // Satellite outer glow
            const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, sat.size * 3.1);
            sg.addColorStop(0, `rgba(${rgb}, ${(0.45 * alpha).toFixed(3)})`);
            sg.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(sx, sy, sat.size * 3.1, 0, Math.PI * 2);
            ctx.fill();

            // Draw distinct cyber node geometry
            if (sat.shape === "hex") {
              ctx.strokeStyle = `rgba(${rgb}, ${(0.95 * alpha).toFixed(3)})`;
              ctx.fillStyle = `rgba(4, 12, 28, 0.85)`;
              ctx.lineWidth = 1.3;
              drawHex(sx, sy, sat.size, coreRot * 1.1);
              ctx.fill();
              ctx.stroke();
            } else if (sat.shape === "diamond") {
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(Math.PI / 4 + coreRot * 0.4);
              ctx.fillStyle = `rgba(224,242,254,${(0.9 * alpha).toFixed(3)})`;
              ctx.strokeStyle = `rgba(${rgb}, ${(0.9 * alpha).toFixed(3)})`;
              ctx.lineWidth = 1.2;
              ctx.fillRect(-sat.size * 0.55, -sat.size * 0.55, sat.size * 1.1, sat.size * 1.1);
              ctx.strokeRect(-sat.size * 0.85, -sat.size * 0.85, sat.size * 1.7, sat.size * 1.7);
              ctx.restore();
            } else if (sat.shape === "ring") {
              ctx.strokeStyle = `rgba(${rgb}, ${(0.92 * alpha).toFixed(3)})`;
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.arc(sx, sy, sat.size, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = `rgba(255,255,255,${(0.85 * alpha).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, 2, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = `rgba(${rgb}, ${(0.88 * alpha).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, sat.size, 0, Math.PI * 2);
              ctx.fill();
            }

            // Orbiting mini cyber "moon" satellite
            if (sat.hasMoon) {
              const mAngle = coreRot * 2.8 + sat.offset;
              const moonR = sat.size + 9;
              const mx = sx + Math.cos(mAngle) * moonR;
              const my = sy + Math.sin(mAngle) * (moonR * 0.65);
              ctx.strokeStyle = `rgba(${rgb}, ${(0.24 * alpha).toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.ellipse(sx, sy, moonR, moonR * 0.65, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = `rgba(224,242,254,${(0.9 * alpha).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }

            // Subtle telemetry code label
            if (sat.label && !isMobile && alpha > 0.55) {
              ctx.font = "9px 'JetBrains Mono', monospace";
              ctx.fillStyle = `rgba(${rgb}, ${(0.62 * alpha).toFixed(3)})`;
              ctx.fillText(sat.label, sx + sat.size + 6, sy + 3);
            }

            liveSatellitePositions.push({ x: sx, y: sy, color: rgb, label: sat.label });
          }
        }

        // 3. Interactive Targeting Beams connecting mouse cursor to nearby orbiting nodes!
        if (mouseActive && proximity > 0.05) {
          for (const sat of liveSatellitePositions) {
            const d = Math.hypot(smoothMx - sat.x, smoothMy - sat.y);
            if (d < 210) {
              const beamAlpha = (1 - d / 210) * 0.42 * mult;
              const bg = ctx.createLinearGradient(smoothMx, smoothMy, sat.x, sat.y);
              bg.addColorStop(0, `rgba(224, 242, 254, ${beamAlpha.toFixed(3)})`);
              bg.addColorStop(1, `rgba(${sat.color}, ${(beamAlpha * 0.85).toFixed(3)})`);
              ctx.strokeStyle = bg;
              ctx.lineWidth = 0.9;
              ctx.setLineDash([3, 5]);
              ctx.beginPath();
              ctx.moveTo(smoothMx, smoothMy);
              ctx.lineTo(sat.x, sat.y);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
    };
  }, [showSphere, intensity]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
      {/* Moving deep blue, cyan & violet atmospheric light mesh */}
      <div className="animate-mesh-drift absolute -left-[18%] -top-[18%] h-[780px] w-[780px] rounded-full bg-blue-600/20 blur-[150px]" />
      <div
        className="animate-mesh-drift absolute right-[-12%] top-[8%] h-[700px] w-[700px] rounded-full bg-cyan-500/16 blur-[150px]"
        style={{ animationDelay: "-8s" }}
      />
      <div
        className="animate-mesh-drift absolute left-[24%] top-[38%] h-[580px] w-[580px] rounded-full bg-violet-600/14 blur-[160px]"
        style={{ animationDelay: "-14s" }}
      />
      <div
        className="animate-mesh-drift absolute bottom-[-20%] right-[14%] h-[640px] w-[640px] rounded-full bg-blue-700/14 blur-[150px]"
        style={{ animationDelay: "-5s" }}
      />

      {/* Diagonal cinematic light beams */}
      <div className="absolute -top-32 left-[18%] h-[960px] w-[1px] rotate-[28deg] bg-gradient-to-b from-transparent via-cyan-300/20 to-transparent blur-[1px]" />
      <div className="absolute -top-40 right-[24%] h-[880px] w-[2px] -rotate-[24deg] bg-gradient-to-b from-transparent via-violet-400/16 to-transparent blur-[2px]" />

      {/* Slowly drifting technical grid */}
      <div className="cyber-grid-bg animate-grid-drift absolute -inset-[64px] opacity-65" />

      {/* Faint circuit traces */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="noirCircuitSolar" width="320" height="320" patternUnits="userSpaceOnUse">
            <path
              d="M0 80 H70 L100 110 H210 L235 85 H320 M160 0 V55 L190 85 V165 L145 210 V320 M0 245 H85 L120 210"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1"
            />
            <circle cx="70" cy="80" r="2.5" fill="#22d3ee" />
            <circle cx="210" cy="110" r="2.5" fill="#a78bfa" />
            <circle cx="190" cy="85" r="2" fill="#22d3ee" />
            <circle cx="145" cy="210" r="2.5" fill="#38bdf8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#noirCircuitSolar)" />
      </svg>

      {/* Interactive Cyber Solar System + Telemetry Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Soft cinematic vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_36%,rgba(2,4,10,0.64)_100%)]" />
    </div>
  );
}
