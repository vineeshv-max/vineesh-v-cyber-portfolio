import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#02040a",
        noir: {
          950: "#03060f",
          900: "#060b19",
          800: "#0a1226",
          700: "#101d3b",
        },
        navy: {
          950: "#040813",
          900: "#070e20",
          800: "#0c1630",
          700: "#122147",
        },
        cyber: {
          cyan: "#22d3ee",
          electric: "#38bdf8",
          blue: "#2563eb",
          violet: "#7c3aed",
          iris: "#a78bfa",
          teal: "#06b6d4",
          ice: "#e0f2fe",
        },
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-sora)", "system-ui", "sans-serif"],
        sora: ["var(--font-sora)", "var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 28px rgba(34, 211, 238, 0.2)",
        "glow-violet": "0 0 38px rgba(124, 58, 237, 0.2)",
        "glow-strong": "0 0 48px rgba(34, 211, 238, 0.28), 0 0 96px rgba(37, 99, 235, 0.16), 0 0 120px rgba(124, 58, 237, 0.12)",
        card: "0 24px 64px -24px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      },
      animation: {
        "float-slow": "floatSlow 8s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3.6s ease-in-out infinite",
        "scan-line": "scanLine 2.8s linear infinite",
        "radar-spin": "radarSpin 14s linear infinite",
        "radar-reverse": "radarReverse 22s linear infinite",
        "mesh-drift": "meshDrift 22s ease-in-out infinite alternate",
        "border-orbit": "borderOrbit 6s linear infinite",
        "scroll-drop": "scrollDrop 2.2s ease-in-out infinite",
        "grid-drift": "gridDrift 18s linear infinite",
        "pendulum": "pendulum 6s ease-in-out infinite",
      },
      keyframes: {
        pendulum: {
          "0%, 100%": { transform: "rotate(-1.35deg)" },
          "50%": { transform: "rotate(1.35deg)" },
        },
        gridDrift: {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(64px, 64px, 0)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "1" },
        },
        scanLine: {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "15%": { opacity: "0.85" },
          "85%": { opacity: "0.85" },
          "100%": { transform: "translateY(460%)", opacity: "0" },
        },
        radarSpin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        radarReverse: {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        meshDrift: {
          "0%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(3%, -3%, 0) scale(1.06)" },
          "100%": { transform: "translate3d(-2%, 2%, 0) scale(1.02)" },
        },
        borderOrbit: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        scrollDrop: {
          "0%": { transform: "translateY(0)", opacity: "0" },
          "25%": { opacity: "1" },
          "80%": { transform: "translateY(14px)", opacity: "0" },
          "100%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
