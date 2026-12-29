"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import * as THREE from "three";

export interface CyberGenesisSceneProps {
  onPhaseChange: (phase: string, progress: number) => void;
  onEntryShimmer: () => void;
  onFusionPulse: () => void;
  onPortalWhoosh: () => void;
  onRevealStart: () => void;
  onComplete: () => void;
  skipSignal: number;
}

interface ConvergingElement {
  group: THREE.Group;
  startPos: THREE.Vector3;
  orbitRadius: number;
  orbitAngle: number;
  orbitHeight: number;
  orbitSpeed: number;
  rotSpeed: THREE.Vector3;
  baseScale: number;
  wireMats: THREE.LineBasicMaterial[];
  solidMats: THREE.MeshPhysicalMaterial[];
}

const COLORS = {
  void: 0x02040a,
  navy: 0x081326,
  electricBlue: 0x176bff,
  cyan: 0x00e5ff,
  violet: 0x7545ff,
  silver: 0xdbeafe,
};

function makeBinaryTex(ch: "0" | "1", color: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.font = "700 40px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.fillText(ch, 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

function makeShieldGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 1.0);
  s.lineTo(0.76, 0.65);
  s.quadraticCurveTo(0.8, -0.18, 0.48, -0.65);
  s.quadraticCurveTo(0.22, -0.92, 0, -1.06);
  s.quadraticCurveTo(-0.22, -0.92, -0.48, -0.65);
  s.quadraticCurveTo(-0.8, -0.18, -0.76, 0.65);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.center();
  return g;
}

/* ---------- Custom GLSL Shader: Volumetric Cyber Core Energy Sphere ---------- */
const CORE_VERT = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  void main() {
    vPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAG = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash(i + vec3(0,0,0));
    float n100 = hash(i + vec3(1,0,0));
    float n010 = hash(i + vec3(0,1,0));
    float n110 = hash(i + vec3(1,1,0));
    float n001 = hash(i + vec3(0,0,1));
    float n101 = hash(i + vec3(1,0,1));
    float n011 = hash(i + vec3(0,1,1));
    float n111 = hash(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.4);
    float n = noise(vPos * 2.4 + vec3(uTime * 0.9, -uTime * 0.7, uTime * 0.5));
    float n2 = noise(vPos * 4.5 - vec3(uTime * 1.4, uTime * 0.8, -uTime * 0.6));
    float bands = smoothstep(0.32, 0.78, n * 0.65 + n2 * 0.45);

    vec3 cBlue = vec3(0.09, 0.42, 1.0);
    vec3 cCyan = vec3(0.0, 0.9, 1.0);
    vec3 cViolet = vec3(0.46, 0.27, 1.0);
    vec3 cSilver = vec3(0.92, 0.97, 1.0);

    vec3 col = mix(cBlue, cCyan, bands);
    col = mix(col, cViolet, fresnel * 0.65);
    col += cSilver * pow(fresnel, 3.0) * 1.25;
    col *= uIntensity;

    float alpha = (0.35 + fresnel * 0.65 + bands * 0.22) * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

/* ---------- Custom GLSL Shader: Swirling Holographic Portal Iris ---------- */
const PORTAL_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAG = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uOpen;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);

    float swirl = sin(a * 6.0 - r * 14.0 + uTime * 5.2) * 0.5 + 0.5;
    float swirl2 = sin(a * 12.0 + r * 9.0 - uTime * 3.6) * 0.5 + 0.5;
    float outerRing = smoothstep(0.96, 0.78, r) * smoothstep(0.32 * uOpen, 0.62, r);
    float brightRim = exp(-pow((r - mix(0.35, 0.76, uOpen)) * 12.0, 2.0));
    float centerGlow = exp(-r * r * 6.0) * (1.0 - uOpen * 0.85);

    vec3 cCyan = vec3(0.0, 0.9, 1.0);
    vec3 cBlue = vec3(0.09, 0.42, 1.0);
    vec3 cViolet = vec3(0.46, 0.27, 1.0);
    vec3 cWhite = vec3(0.95, 0.99, 1.0);

    vec3 col = mix(cBlue, cCyan, swirl);
    col = mix(col, cViolet, swirl2 * 0.55);
    col += cWhite * (brightRim * 1.15 + centerGlow * 0.85);

    float alpha = (outerRing * 0.62 + brightRim * 0.95 + centerGlow * 0.55) * uOpacity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

export function CyberGenesisScene({
  onPhaseChange,
  onEntryShimmer,
  onFusionPulse,
  onPortalWhoosh,
  onRevealStart,
  onComplete,
  skipSignal,
}: CyberGenesisSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  const callbacksRef = useRef({
    onPhaseChange,
    onEntryShimmer,
    onFusionPulse,
    onPortalWhoosh,
    onRevealStart,
    onComplete,
  });
  callbacksRef.current = {
    onPhaseChange,
    onEntryShimmer,
    onFusionPulse,
    onPortalWhoosh,
    onRevealStart,
    onComplete,
  };

  // Handle Skip Intro smoothly
  useEffect(() => {
    if (skipSignal === 0 || completedRef.current) return;
    completedRef.current = true;
    tlRef.current?.kill();
    callbacksRef.current.onRevealStart();
    const timer = window.setTimeout(() => {
      callbacksRef.current.onComplete();
    }, 520);
    return () => window.clearTimeout(timer);
  }, [skipSignal]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w < 768;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(w, h);
    renderer.setClearColor(COLORS.void, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.void);
    scene.fog = new THREE.FogExp2(COLORS.void, 0.042);

    const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 140);
    camera.position.set(0, 0.35, 13.5);

    // Cinematic lighting
    const ambient = new THREE.AmbientLight(0x0c1b36, 0.2);
    const keyLight = new THREE.DirectionalLight(COLORS.cyan, 0.2);
    keyLight.position.set(6, 9, 12);
    const violetLight = new THREE.DirectionalLight(COLORS.violet, 0.2);
    violetLight.position.set(-10, -5, 8);
    const corePoint = new THREE.PointLight(COLORS.electricBlue, 0, 28);
    corePoint.position.set(0, 0, 0);
    scene.add(ambient, keyLight, violetLight, corePoint);

    // ---------------- Atmosphere: Digital Dust & Stardust ----------------
    const dustCount = isMobile ? 220 : 520;
    const dustPos = new Float32Array(dustCount * 3);
    const dustBase = new Float32Array(dustCount * 3);
    const dustColor = new Float32Array(dustCount * 3);
    const c1 = new THREE.Color(COLORS.cyan);
    const c2 = new THREE.Color(COLORS.electricBlue);
    const c3 = new THREE.Color(COLORS.violet);

    for (let i = 0; i < dustCount; i++) {
      const r = 3.5 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = r * Math.cos(phi) - 3;
      dustPos[i * 3] = x;
      dustPos[i * 3 + 1] = y;
      dustPos[i * 3 + 2] = z;
      dustBase[i * 3] = x;
      dustBase[i * 3 + 1] = y;
      dustBase[i * 3 + 2] = z;
      const pick = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      dustColor[i * 3] = pick.r;
      dustColor[i * 3 + 1] = pick.g;
      dustColor[i * 3 + 2] = pick.b;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("color", new THREE.BufferAttribute(dustColor, 3));
    const dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.085 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Floating Binary Numbers (0s and 1s)
    const zeroTex = makeBinaryTex("0", "#00E5FF");
    const oneTex = makeBinaryTex("1", "#93C5FD");
    const binaryCount = isMobile ? 18 : 38;
    const binaries: Array<{ sp: THREE.Sprite; base: THREE.Vector3; speed: number }> = [];
    for (let i = 0; i < binaryCount; i++) {
      const m = new THREE.SpriteMaterial({
        map: i % 2 === 0 ? zeroTex : oneTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(m);
      const bx = (Math.random() - 0.5) * 18;
      const by = (Math.random() - 0.5) * 11;
      const bz = -3 - Math.random() * 14;
      sp.position.set(bx, by, bz);
      const sc = 0.28 + Math.random() * 0.28;
      sp.scale.set(sc, sc, 1);
      scene.add(sp);
      binaries.push({ sp, base: new THREE.Vector3(bx, by, bz), speed: 0.4 + Math.random() * 0.7 });
    }

    // ---------------- Incoming 3D Cyber Elements ----------------
    const shieldGeo = makeShieldGeo();
    const lockBodyGeo = new THREE.BoxGeometry(0.95, 0.82, 0.34);
    const lockShackleGeo = new THREE.TorusGeometry(0.31, 0.07, 12, 28, Math.PI);
    const chipGeo = new THREE.BoxGeometry(1.25, 1.25, 0.09);
    const chipDieGeo = new THREE.BoxGeometry(0.5, 0.5, 0.16);
    const shardGeo = new THREE.OctahedronGeometry(0.52, 0);
    const nodeGeo = new THREE.IcosahedronGeometry(0.32, 1);
    const torusGeo = new THREE.TorusGeometry(1.18, 0.045, 14, 64);

    const converging: ConvergingElement[] = [];

    function createCyberObject(
      kind: "shield" | "lock" | "chip" | "shard" | "node" | "ring",
      startPos: [number, number, number],
      orbitRadius: number,
      orbitAngle: number,
      orbitHeight: number,
      scale: number,
      accentHex: number
    ) {
      const group = new THREE.Group();
      group.position.set(...startPos);
      group.scale.setScalar(scale * 0.4);

      const solidMat = new THREE.MeshPhysicalMaterial({
        color: COLORS.navy,
        emissive: accentHex,
        emissiveIntensity: 0.65,
        metalness: 0.78,
        roughness: 0.18,
        transparent: true,
        opacity: 0,
      });

      const wireMat = new THREE.LineBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });

      const wireMats: THREE.LineBasicMaterial[] = [wireMat];
      const solidMats: THREE.MeshPhysicalMaterial[] = [solidMat];

      if (kind === "shield") {
        group.add(new THREE.Mesh(shieldGeo, solidMat));
        group.add(new THREE.LineSegments(new THREE.EdgesGeometry(shieldGeo, 18), wireMat));
        const vMat = new THREE.LineBasicMaterial({
          color: COLORS.silver,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
        });
        const vGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-0.34, 0.28, 0.14),
          new THREE.Vector3(0, -0.36, 0.14),
          new THREE.Vector3(0, -0.36, 0.14),
          new THREE.Vector3(0.34, 0.28, 0.14),
        ]);
        group.add(new THREE.LineSegments(vGeo, vMat));
        wireMats.push(vMat);
      } else if (kind === "lock") {
        const body = new THREE.Mesh(lockBodyGeo, solidMat);
        body.position.y = -0.22;
        const bw = new THREE.LineSegments(new THREE.EdgesGeometry(lockBodyGeo), wireMat);
        bw.position.y = -0.22;
        const sh = new THREE.Mesh(lockShackleGeo, solidMat);
        sh.position.y = 0.2;
        const sw = new THREE.LineSegments(new THREE.EdgesGeometry(lockShackleGeo), wireMat);
        sw.position.y = 0.2;
        group.add(body, bw, sh, sw);
      } else if (kind === "chip") {
        group.add(new THREE.Mesh(chipGeo, solidMat));
        group.add(new THREE.LineSegments(new THREE.EdgesGeometry(chipGeo), wireMat));
        const die = new THREE.Mesh(chipDieGeo, solidMat);
        die.position.z = 0.06;
        group.add(die);
      } else if (kind === "ring") {
        const rm = new THREE.MeshPhysicalMaterial({
          color: COLORS.silver,
          emissive: accentHex,
          emissiveIntensity: 0.45,
          metalness: 0.92,
          roughness: 0.14,
          transparent: true,
          opacity: 0,
        });
        group.add(new THREE.Mesh(torusGeo, rm));
        solidMats.push(rm);
      } else if (kind === "shard") {
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: 0.5,
          roughness: 0.08,
          metalness: 0.25,
          transparent: true,
          opacity: 0,
        });
        group.add(new THREE.Mesh(shardGeo, glassMat));
        group.add(new THREE.LineSegments(new THREE.EdgesGeometry(shardGeo), wireMat));
        solidMats.push(glassMat);
      } else {
        group.add(new THREE.Mesh(nodeGeo, solidMat));
        group.add(new THREE.LineSegments(new THREE.EdgesGeometry(nodeGeo), wireMat));
      }

      scene.add(group);
      converging.push({
        group,
        startPos: new THREE.Vector3(...startPos),
        orbitRadius,
        orbitAngle,
        orbitHeight,
        orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.1 + Math.random() * 1.1),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 2.2,
          (Math.random() - 0.5) * 2.6,
          (Math.random() - 0.5) * 1.8
        ),
        baseScale: scale,
        wireMats,
        solidMats,
      });
    }

    // Balanced multi-directional entrance ensemble
    createCyberObject("shield", [-14, 5, -6], 2.5, 0.2, 0.4, 1.18, COLORS.cyan);
    createCyberObject("lock", [14, -4, -5], 2.6, 2.3, -0.35, 1.1, COLORS.electricBlue);
    createCyberObject("chip", [-12, -6, -9], 2.9, 4.1, 0.6, 1.05, COLORS.violet);
    createCyberObject("ring", [11, 7, -8], 2.3, 1.1, 0, 1.25, COLORS.cyan);
    createCyberObject("ring", [-10, -7, -6], 2.1, 3.6, 0, 1.08, COLORS.violet);
    createCyberObject("shard", [13, 2, -2], 2.8, 5.1, 0.8, 0.92, COLORS.cyan);
    createCyberObject("shard", [-13, 0, 1], 2.9, 2.9, -0.7, 0.85, COLORS.violet);
    createCyberObject("shard", [0, 10, -7], 2.4, 0.9, 0.9, 0.82, COLORS.silver);
    createCyberObject("node", [-8, 8, -4], 2.2, 1.7, -0.5, 1.0, COLORS.electricBlue);
    createCyberObject("node", [9, -8, -4], 2.2, 4.8, 0.45, 0.95, COLORS.cyan);
    if (!isMobile) {
      createCyberObject("chip", [15, 6, -10], 3.1, 3.2, -0.8, 0.92, COLORS.electricBlue);
      createCyberObject("shard", [-7, -9, -3], 2.7, 5.8, 0.35, 0.78, COLORS.silver);
      createCyberObject("node", [6, 9, -6], 2.5, 2.6, 0.7, 0.88, COLORS.violet);
    }

    // Dynamic connecting circuit lines between converging cyber elements
    const connPos = new Float32Array(converging.length * converging.length * 6);
    const connGeo = new THREE.BufferGeometry();
    connGeo.setAttribute("position", new THREE.BufferAttribute(connPos, 3));
    const connMat = new THREE.LineBasicMaterial({
      color: COLORS.cyan,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const connLines = new THREE.LineSegments(connGeo, connMat);
    scene.add(connLines);

    // Curved Energy Stream Tubes converging into center
    const streamMats: THREE.MeshBasicMaterial[] = [];
    const streamGroup = new THREE.Group();
    const streamDefs = [
      { pts: [[-10, 4, -8], [-4, 2, -3], [0, 0, 0]], color: COLORS.electricBlue },
      { pts: [[10, -3, -7], [4, -1.5, -2.5], [0, 0, 0]], color: COLORS.cyan },
      { pts: [[0, 7, -9], [1.5, 2.5, -3], [0, 0, 0]], color: COLORS.violet },
      { pts: [[-2, -7, -8], [-1, -2.5, -3], [0, 0, 0]], color: COLORS.cyan },
    ];
    for (const def of streamDefs) {
      const curve = new THREE.CatmullRomCurve3(
        def.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
      );
      const tGeo = new THREE.TubeGeometry(curve, 36, 0.035, 8, false);
      const tMat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      streamMats.push(tMat);
      streamGroup.add(new THREE.Mesh(tGeo, tMat));
    }
    scene.add(streamGroup);

    // ---------------- Shader Cyber Core (Act 3 Fusion) ----------------
    const coreUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uIntensity: { value: 1.0 },
    };
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      uniforms: coreUniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 48), coreMat);
    coreSphere.scale.setScalar(0.01);
    scene.add(coreSphere);

    // Shockwave Ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: COLORS.silver,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.08, 64), shockMat);
    scene.add(shockRing);

    // ---------------- Glowing Circular Portal (Act 4 Zoom-Through) ----------------
    const portalUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uOpen: { value: 0 },
    };
    const portalMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_VERT,
      fragmentShader: PORTAL_FRAG,
      uniforms: portalUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), portalMat);
    portalMesh.scale.setScalar(0.01);
    scene.add(portalMesh);

    // Metallic calibrated portal bezel rings
    const bezelGroup = new THREE.Group();
    const bezelMatA = new THREE.MeshPhysicalMaterial({
      color: COLORS.silver,
      emissive: COLORS.cyan,
      emissiveIntensity: 0.7,
      metalness: 0.9,
      roughness: 0.16,
      transparent: true,
      opacity: 0,
    });
    const bezelA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.032, 12, 96), bezelMatA);
    const bezelB = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.018, 12, 96), bezelMatA);
    bezelGroup.add(bezelA, bezelB);
    bezelGroup.scale.setScalar(0.01);
    scene.add(bezelGroup);

    // ---------------- GSAP Master Choreography (6.4s Total) ----------------
    const state = {
      enterProgress: 0, // 0 -> 1 fly in
      orbitMix: 0, // 0 -> 1 spiraling orbit
      collapse: 0, // 0 -> 1 pulled into core
      orbitSpin: 0,
      particlePull: 0,
    };

    const tl = gsap.timeline({
      onUpdate: () => {
        const p = Math.min(1, tl.progress());
        const t = tl.time();
        let label = "INITIALIZING UNIVERSE";
        if (t >= 1.0 && t < 3.0) label = "ASSEMBLING CYBER ELEMENTS";
        else if (t >= 3.0 && t < 4.45) label = "CORE CONVERGENCE";
        else if (t >= 4.45 && t < 5.75) label = "OPENING PORTAL";
        else if (t >= 5.75) label = "ENTERING PORTFOLIO";
        callbacksRef.current.onPhaseChange(label, p);
      },
      onComplete: () => {
        if (!completedRef.current) {
          completedRef.current = true;
          callbacksRef.current.onComplete();
        }
      },
    });
    tlRef.current = tl;

    // ACT 1 (0.0 – 1.0s): Dark digital universe awakens immediately on frame 1
    tl.to(scene.fog, { density: 0.024, duration: 1.0, ease: "power2.out" }, 0)
      .to(ambient, { intensity: 1.4, duration: 1.0, ease: "power2.out" }, 0)
      .to(keyLight, { intensity: 2.0, duration: 1.0, ease: "power2.out" }, 0)
      .to(violetLight, { intensity: 1.65, duration: 1.0, ease: "power2.out" }, 0)
      .to(dustMat, { opacity: 0.78, duration: 1.0, ease: "power2.out" }, 0)
      .to(
        binaries.map((b) => b.sp.material),
        { opacity: 0.34, duration: 0.9, stagger: 0.015, ease: "power2.out" },
        0.15
      );

    // ACT 2 (1.0 – 3.0s): Cyber elements fly into scene & stream energy
    tl.call(() => callbacksRef.current.onEntryShimmer(), [], 1.05)
      .to(
        state,
        { enterProgress: 1, orbitMix: 0.85, duration: 1.9, ease: "power3.out" },
        1.0
      )
      .to(
        state,
        { orbitSpin: Math.PI * 2.2, duration: 2.1, ease: "power1.in" },
        1.0
      )
      .to(
        converging.flatMap((c) => c.solidMats),
        { opacity: 0.34, duration: 0.9, stagger: 0.03, ease: "power2.out" },
        1.05
      )
      .to(
        converging.flatMap((c) => c.wireMats),
        { opacity: 0.86, duration: 0.8, stagger: 0.03, ease: "power2.out" },
        1.05
      )
      .to(streamMats, { opacity: 0.38, duration: 0.9, stagger: 0.08, ease: "power2.out" }, 1.2)
      .to(connMat, { opacity: 0.44, duration: 0.9, ease: "power2.out" }, 1.7)
      .to(camera.position, { z: 10.6, y: 0.1, duration: 2.0, ease: "power2.inOut" }, 1.0);

    // ACT 3 (3.0 – 4.5s): Accelerate, magnetic attraction, fusion into Cyber Core + Shockwave
    tl.to(state, { orbitMix: 1, collapse: 1, duration: 1.32, ease: "power3.in" }, 3.0)
      .to(state, { orbitSpin: Math.PI * 7.8, duration: 1.35, ease: "power3.in" }, 3.0)
      .to(state, { particlePull: 1, duration: 1.25, ease: "power2.in" }, 3.0)
      .to(corePoint, { intensity: 4.8, duration: 1.25, ease: "power3.in" }, 3.05)
      .to(coreSphere.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 1.1, ease: "expo.out" }, 3.45)
      .to(coreUniforms.uOpacity, { value: 1, duration: 0.65, ease: "power2.out" }, 3.45)
      .to(
        converging.flatMap((c) => [...c.solidMats, ...c.wireMats]),
        { opacity: 0, duration: 0.35, ease: "power2.in" },
        4.05
      )
      .to(streamMats, { opacity: 0, duration: 0.4, ease: "power2.in" }, 4.0)
      .to(connMat, { opacity: 0, duration: 0.35, ease: "power2.in" }, 4.05)
      // Fusion Shockwave & subtle silver-cyan light flash
      .call(() => callbacksRef.current.onFusionPulse(), [], 4.25)
      .to(shockMat, { opacity: 0.9, duration: 0.08, ease: "power2.out" }, 4.25)
      .to(shockRing.scale, { x: 13.5, y: 13.5, z: 1, duration: 0.95, ease: "expo.out" }, 4.25)
      .to(shockMat, { opacity: 0, duration: 0.85, ease: "power2.out" }, 4.35)
      .to(coreUniforms.uIntensity, { value: 2.3, duration: 0.14, ease: "power2.out" }, 4.25)
      .to(coreUniforms.uIntensity, { value: 1.15, duration: 0.55, ease: "power2.out" }, 4.39);

    if (flashRef.current) {
      tl.to(flashRef.current, { opacity: 0.46, duration: 0.09, ease: "power2.out" }, 4.25).to(
        flashRef.current,
        { opacity: 0, duration: 0.55, ease: "power2.out" },
        4.34
      );
    }

    // ACT 4 (4.5 – 6.0s): Transform Core into Glowing Portal & Zoom Through
    tl.call(() => callbacksRef.current.onPortalWhoosh(), [], 4.55)
      .to(coreUniforms.uOpacity, { value: 0, duration: 0.55, ease: "power2.in" }, 4.55)
      .to(coreSphere.scale, { x: 2.6, y: 2.6, z: 2.6, duration: 0.6, ease: "power2.in" }, 4.55)
      .to(portalMesh.scale, { x: 1.65, y: 1.65, z: 1, duration: 1.25, ease: "expo.out" }, 4.5)
      .to(portalUniforms.uOpacity, { value: 1, duration: 0.45, ease: "power2.out" }, 4.5)
      .to(portalUniforms.uOpen, { value: 1, duration: 1.2, ease: "power2.inOut" }, 4.65)
      .to(bezelGroup.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 1.15, ease: "expo.out" }, 4.52)
      .to(bezelMatA, { opacity: 0.85, duration: 0.45, ease: "power2.out" }, 4.52)
      // Camera zooms straight THROUGH the glowing portal
      .to(camera.position, { z: -1.6, y: 0, duration: 1.25, ease: "power3.in" }, 4.75)
      .to(camera, { fov: 78, duration: 1.2, ease: "power3.in", onUpdate: () => camera.updateProjectionMatrix() }, 4.75);

    // ACT 5 (5.75 – 6.4s): Smooth reveal of actual homepage
    tl.call(() => callbacksRef.current.onRevealStart(), [], 5.72)
      .to(portalUniforms.uOpacity, { value: 0, duration: 0.55, ease: "power2.out" }, 5.78)
      .to(bezelMatA, { opacity: 0, duration: 0.45, ease: "power2.out" }, 5.75)
      .to(dustMat, { opacity: 0, duration: 0.5, ease: "power2.out" }, 5.75)
      .to(
        binaries.map((b) => b.sp.material),
        { opacity: 0, duration: 0.45, ease: "power2.out" },
        5.72
      );

    // Resize listener
    const onResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    // ---------------- Render Loop ----------------
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      coreUniforms.uTime.value = t;
      portalUniforms.uTime.value = t;
      bezelA.rotation.z = t * 0.45;
      bezelB.rotation.z = -t * 0.3;
      streamGroup.rotation.z = t * 0.35;

      // Update converging cyber objects & live connection lines
      const radiusMult = 1 - state.collapse * 0.94;
      for (const el of converging) {
        const theta = el.orbitAngle + state.orbitSpin * el.orbitSpeed;
        const ox = Math.cos(theta) * el.orbitRadius * radiusMult;
        const oy = el.orbitHeight * radiusMult + Math.sin(theta * 1.5) * 0.4 * radiusMult;
        const oz = Math.sin(theta) * el.orbitRadius * 0.65 * radiusMult;

        el.group.position.lerpVectors(
          el.startPos,
          new THREE.Vector3(ox, oy, oz),
          state.enterProgress
        );
        const s = el.baseScale * (0.4 + state.enterProgress * 0.65) * (1 - state.collapse * 0.78);
        el.group.scale.setScalar(Math.max(0.02, s));

        el.group.rotation.x += el.rotSpeed.x * 0.016 * (1 + state.collapse * 2.5);
        el.group.rotation.y += el.rotSpeed.y * 0.016 * (1 + state.collapse * 2.5);
        el.group.rotation.z += el.rotSpeed.z * 0.012;
      }

      // Connect converging objects with sleek glowing circuit lines
      let idx = 0;
      for (let i = 0; i < converging.length; i++) {
        for (let j = i + 1; j < converging.length; j++) {
          const a = converging[i].group.position;
          const b = converging[j].group.position;
          if (a.distanceTo(b) < 5.2) {
            connPos[idx++] = a.x;
            connPos[idx++] = a.y;
            connPos[idx++] = a.z;
            connPos[idx++] = b.x;
            connPos[idx++] = b.y;
            connPos[idx++] = b.z;
          }
        }
      }
      connGeo.setDrawRange(0, idx / 3);
      (connGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

      // Magnetic pull on atmospheric dust particles during fusion
      const dAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const bx = dustBase[i * 3];
        const by = dustBase[i * 3 + 1];
        const bz = dustBase[i * 3 + 2];
        const pull = 1 - state.particlePull * 0.82;
        dAttr.setXYZ(
          i,
          bx * pull + Math.sin(t * 0.6 + i) * 0.08,
          by * pull + Math.cos(t * 0.5 + i) * 0.08,
          bz * pull
        );
      }
      dAttr.needsUpdate = true;

      // Floating binary numbers gently drift & pull inward
      for (const b of binaries) {
        const pull = 1 - state.particlePull * 0.72;
        b.sp.position.x = b.base.x * pull;
        b.sp.position.y = b.base.y * pull + Math.sin(t * b.speed) * 0.25;
        b.sp.position.z = b.base.z * pull;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      tl.kill();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments || child instanceof THREE.Sprite || child instanceof THREE.Points) {
          child.geometry?.dispose?.();
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material?.dispose?.();
        }
      });
      zeroTex.dispose();
      oneTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />
      {/* Brief crisp silver-cyan fusion light flash */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(circle at center, rgba(230,247,255,0.95) 0%, rgba(0,229,255,0.55) 28%, rgba(117,69,255,0.22) 55%, transparent 78%)",
        }}
      />
    </>
  );
}
