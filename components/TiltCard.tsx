"use client";

import { useRef, useState } from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  cursorMode?: "project" | "certificate" | "button" | "link";
}

/**
 * Subtle 3D perspective tilt card with dynamic cursor-tracked blue/cyan sheen.
 * GPU-friendly transform updates with zero layout thrash.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 6,
  cursorMode,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState("perspective(1100px) rotateX(0deg) rotateY(0deg)");
  const [sheen, setSheen] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    setTransform(`perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`);
    setSheen({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleLeave = () => {
    setTransform("perspective(1100px) rotateX(0deg) rotateY(0deg)");
    setSheen((s) => ({ ...s, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      data-cursor={cursorMode}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform,
        transition: sheen.opacity === 1 ? "transform 90ms ease-out" : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative will-change-transform ${className}`}
    >
      {/* Iridescent holographic cyan-blue-violet light reflection following mouse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: sheen.opacity,
          background:
            cursorMode === "certificate"
              ? `radial-gradient(360px circle at ${sheen.x}% ${sheen.y}%, rgba(0, 229, 255, 0.22), rgba(117, 69, 255, 0.14) 30%, rgba(224, 242, 254, 0.08) 48%, transparent 70%)`
              : `radial-gradient(440px circle at ${sheen.x}% ${sheen.y}%, rgba(56, 189, 248, 0.18), rgba(117, 69, 255, 0.09) 34%, transparent 66%)`,
          mixBlendMode: "screen",
        }}
      />
      {children}
    </div>
  );
}
