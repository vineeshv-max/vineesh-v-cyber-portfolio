"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Volume2, VolumeX, FastForward } from "lucide-react";
import { CyberGenesisAudio } from "./CyberGenesisAudio";
import { CyberGenesisScene } from "./CyberGenesisScene";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const SESSION_KEY = "cyber_genesis_seen_v1";

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface CyberGenesisIntroProps {
  onRevealChange: (revealed: boolean) => void;
}

/**
 * Lightweight CSS-only fallback when WebGL is unsupported or unavailable.
 */
function CssPortalFallback({
  onRevealStart,
  onComplete,
  skipSignal,
}: {
  onRevealStart: () => void;
  onComplete: () => void;
  skipSignal: number;
}) {
  useEffect(() => {
    if (skipSignal > 0) {
      onRevealStart();
      const t = window.setTimeout(onComplete, 420);
      return () => window.clearTimeout(t);
    }
    const t1 = window.setTimeout(onRevealStart, 2200);
    const t2 = window.setTimeout(onComplete, 2900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [skipSignal, onRevealStart, onComplete]);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#02040a]">
      <div className="relative flex h-56 w-56 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full border border-cyan-400/50" />
        <span className="absolute inset-4 animate-spin rounded-full border border-dashed border-sky-300/60" />
        <span className="absolute inset-8 animate-[spin_4s_linear_infinite_reverse] rounded-full border border-violet-400/55" />
        <span className="h-14 w-14 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-violet-500 shadow-[0_0_70px_rgba(0,229,255,0.8)]" />
      </div>
    </div>
  );
}

export function CyberGenesisIntro({ onRevealChange }: CyberGenesisIntroProps) {
  const [status, setStatus] = useState<"checking" | "playing" | "revealing" | "done">("checking");
  const [webglOk, setWebglOk] = useState(true);
  const [phaseLabel, setPhaseLabel] = useState("INITIALIZING UNIVERSE");
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const [skipSignal, setSkipSignal] = useState(0);

  const audioRef = useRef<CyberGenesisAudio | null>(null);

  useIsomorphicLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("intro") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (reduced || (alreadySeen && !forceReplay)) {
      setStatus("done");
      onRevealChange(true);
      return;
    }

    const ok = supportsWebGL();
    setWebglOk(ok);
    onRevealChange(false);
    setStatus("playing");

    // Lock scrolling only while intro runs
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Initialize subtle procedural audio (mute toggle available immediately)
    const audio = new CyberGenesisAudio();
    audioRef.current = audio;
    audio.initAndStart(false);

    return () => {
      document.body.style.overflow = prevOverflow;
      audio.dispose();
    };
  }, [onRevealChange]);

  const markSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleRevealStart = useCallback(() => {
    setStatus((prev) => (prev === "done" ? "done" : "revealing"));
    onRevealChange(true);
    document.body.style.overflow = "";
    markSeen();
  }, [onRevealChange, markSeen]);

  const handleComplete = useCallback(() => {
    markSeen();
    document.body.style.overflow = "";
    audioRef.current?.dispose();
    audioRef.current = null;
    setStatus("done");
    onRevealChange(true);
  }, [markSeen, onRevealChange]);

  const handleSkip = useCallback(() => {
    setSkipSignal((n) => n + 1);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  // Unmount cleanly after completion so zero blocking or GPU cost remains
  if (status === "done" || status === "checking") {
    return null;
  }

  const fadingOut = status === "revealing";

  return (
    <div
      role="dialog"
      aria-label="Cyber Genesis Introduction"
      className={`fixed inset-0 z-[500] overflow-hidden bg-[#02040a] transition-all duration-700 ease-out ${
        fadingOut ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      {webglOk ? (
        <CyberGenesisScene
          onPhaseChange={(phase, pct) => {
            setPhaseLabel(phase);
            setProgress(pct);
          }}
          onEntryShimmer={() => audioRef.current?.triggerEntryShimmer()}
          onFusionPulse={() => audioRef.current?.triggerFusionPulse()}
          onPortalWhoosh={() => audioRef.current?.triggerPortalWhoosh()}
          onRevealStart={handleRevealStart}
          onComplete={handleComplete}
          skipSignal={skipSignal}
        />
      ) : (
        <CssPortalFallback
          onRevealStart={handleRevealStart}
          onComplete={handleComplete}
          skipSignal={skipSignal}
        />
      )}

      {/* Minimalist Bottom-Left Cinematic Telemetry */}
      <div className="pointer-events-none fixed bottom-6 left-6 z-20 hidden max-w-xs sm:block">
        <div className="font-mono text-[10px] tracking-[0.28em] text-cyan-200/80 uppercase">
          {phaseLabel}
        </div>
        <div className="mt-2 h-[1.5px] w-44 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-400 transition-[width] duration-150"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      {/* Bottom-Right Apple-Style Mute & Skip Intro Controls */}
      <div className="fixed bottom-6 right-6 z-30 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? "Unmute intro sound" : "Mute intro sound"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-slate-200 backdrop-blur-xl transition hover:border-cyan-300/60 hover:text-cyan-200"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-100 backdrop-blur-xl transition hover:border-cyan-300/65 hover:bg-cyan-400/15 hover:text-white"
        >
          Skip Intro
          <FastForward className="h-3.5 w-3.5 text-cyan-300" />
        </button>
      </div>

      {/* Subtle centered branding whisper during early convergence */}
      <div className="pointer-events-none fixed left-1/2 top-8 z-20 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.36em] text-slate-300/70">
        VINEESH V <span className="text-cyan-300">·</span> CYBER GENESIS
      </div>
    </div>
  );
}
