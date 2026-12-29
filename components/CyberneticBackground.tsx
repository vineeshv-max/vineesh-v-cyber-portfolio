"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type ObjectKind = "shield" | "padlock" | "cube" | "sphere" | "microchip" | "hex";
type DepthLayer = "background" | "middle" | "foreground";

interface ReactiveObject {
  group: THREE.Group;
  kind: ObjectKind;
  layer: DepthLayer;
  basePos: THREE.Vector3;
  baseScale: number;
  currentScale: number;
  currentGlow: number;
  rotSpeed: THREE.Vector3;
  floatAmp: THREE.Vector2;
  floatFreq: number;
  floatPhase: number;
  wireMaterials: THREE.LineBasicMaterial[];
  solidMaterials: THREE.MeshPhysicalMaterial[];
  glowSprite?: THREE.Sprite;
  scanRing?: THREE.Mesh;
  rippleRing?: THREE.Mesh;
  ripplePhase: number;
  baseOpacity: number;
  baseWireOpacity: number;
  baseColor: THREE.Color;
  hoverColor: THREE.Color;
}

const PALETTE = {
  deepBlack: 0x03050b,
  midnightNavy: 0x081326,
  electricBlue: 0x176bff,
  cyan: 0x00e5ff,
  violet: 0x7545ff,
  softWhite: 0xe6f7ff,
};

function createGlowTexture(colorHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `${colorHex}cc`);
  grad.addColorStop(0.28, `${colorHex}55`);
  grad.addColorStop(0.65, `${colorHex}14`);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createBinaryTexture(char: "0" | "1", colorHex: string): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);
  ctx.font = "600 40px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 10;
  ctx.fillStyle = colorHex;
  ctx.fillText(char, size / 2, size / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Custom 3D beveled cybersecurity shield geometry */
function buildShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.95);
  shape.lineTo(0.72, 0.62);
  shape.quadraticCurveTo(0.76, -0.15, 0.45, -0.62);
  shape.quadraticCurveTo(0.2, -0.88, 0, -1.0);
  shape.quadraticCurveTo(-0.2, -0.88, -0.45, -0.62);
  shape.quadraticCurveTo(-0.76, -0.15, -0.72, 0.62);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/** Custom 3D hexagonal security frame geometry */
function buildHexGeometry(outerR = 0.72, innerR = 0.52): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) outer.moveTo(x, y);
    else outer.lineTo(x, y);
  }
  outer.closePath();

  const hole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

export function CyberneticBackground({ subtle = false }: { subtle?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768 || window.matchMedia("(pointer: coarse)").matches;
    const isTablet = !isMobile && width < 1120;

    // Gracefully skip WebGL if unavailable
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(PALETTE.deepBlack, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(PALETTE.deepBlack, 0.028);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Three depth layer groups for crisp multi-layer parallax
    const bgGroup = new THREE.Group();
    const midGroup = new THREE.Group();
    const fgGroup = new THREE.Group();
    scene.add(bgGroup, midGroup, fgGroup);

    // Cinematic atmospheric lighting
    const ambient = new THREE.AmbientLight(0x16294a, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(PALETTE.cyan, 1.7);
    keyLight.position.set(8, 10, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(PALETTE.violet, 1.45);
    rimLight.position.set(-10, -4, 6);
    scene.add(rimLight);

    const blueFill = new THREE.PointLight(PALETTE.electricBlue, 2.2, 34);
    blueFill.position.set(0, 3, 7);
    scene.add(blueFill);

    // Shared disposable textures & geometries
    const cyanGlowTex = createGlowTexture("#00E5FF");
    const blueGlowTex = createGlowTexture("#176BFF");
    const violetGlowTex = createGlowTexture("#7545FF");
    const binZeroTex = createBinaryTexture("0", "#00E5FF");
    const binOneTex = createBinaryTexture("1", "#6BA6FF");

    const shieldGeo = buildShieldGeometry();
    const shieldEdges = new THREE.EdgesGeometry(shieldGeo, 18);
    const hexGeo = buildHexGeometry(0.76, 0.56);
    const hexEdges = new THREE.EdgesGeometry(hexGeo, 20);
    const lockBodyGeo = new THREE.BoxGeometry(0.92, 0.78, 0.34);
    const lockBodyEdges = new THREE.EdgesGeometry(lockBodyGeo);
    const lockShackleGeo = new THREE.TorusGeometry(0.3, 0.068, 10, 24, Math.PI);
    const lockKeyholeGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.38, 12);
    const cubeOuterGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const cubeOuterEdges = new THREE.EdgesGeometry(cubeOuterGeo);
    const cubeInnerGeo = new THREE.OctahedronGeometry(0.34, 0);
    const sphereGeo = new THREE.IcosahedronGeometry(0.92, 1);
    const sphereEdges = new THREE.EdgesGeometry(sphereGeo);
    const chipBaseGeo = new THREE.BoxGeometry(1.18, 1.18, 0.08);
    const chipBaseEdges = new THREE.EdgesGeometry(chipBaseGeo);
    const chipDieGeo = new THREE.BoxGeometry(0.48, 0.48, 0.14);
    const chipPinGeo = new THREE.BoxGeometry(0.06, 0.22, 0.04);
    const scanRingGeo = new THREE.RingGeometry(1.08, 1.14, 48);
    const rippleRingGeo = new THREE.RingGeometry(0.9, 0.95, 48);
    const orbitTorusGeo = new THREE.TorusGeometry(1.22, 0.012, 8, 64);

    const reactiveObjects: ReactiveObject[] = [];
    const dim = subtle ? 0.72 : 1.0;

    function addReactiveCyberObject(
      kind: ObjectKind,
      layer: DepthLayer,
      pos: [number, number, number],
      scale: number,
      accent: "cyan" | "blue" | "violet"
    ) {
      const group = new THREE.Group();
      group.position.set(pos[0], pos[1], pos[2]);
      group.scale.setScalar(scale);

      const accentHex =
        accent === "cyan"
          ? PALETTE.cyan
          : accent === "violet"
          ? PALETTE.violet
          : PALETTE.electricBlue;
      const glowTex =
        accent === "cyan"
          ? cyanGlowTex
          : accent === "violet"
          ? violetGlowTex
          : blueGlowTex;

      const baseOpacity = (layer === "foreground" ? 0.16 : layer === "middle" ? 0.12 : 0.08) * dim;
      const baseWireOpacity = (layer === "foreground" ? 0.52 : layer === "middle" ? 0.36 : 0.22) * dim;

      const solidMat = new THREE.MeshPhysicalMaterial({
        color: PALETTE.midnightNavy,
        emissive: accentHex,
        emissiveIntensity: 0.28 * dim,
        roughness: 0.22,
        metalness: 0.65,
        transmission: 0.25,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      });

      const wireMat = new THREE.LineBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: baseWireOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const wireMaterials: THREE.LineBasicMaterial[] = [wireMat];
      const solidMaterials: THREE.MeshPhysicalMaterial[] = [solidMat];

      if (kind === "shield") {
        group.add(new THREE.Mesh(shieldGeo, solidMat));
        group.add(new THREE.LineSegments(shieldEdges, wireMat));
        // Subtle inner V core accent
        const innerWireMat = new THREE.LineBasicMaterial({
          color: PALETTE.softWhite,
          transparent: true,
          opacity: baseWireOpacity * 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const vPts = [
          new THREE.Vector3(-0.34, 0.28, 0.13),
          new THREE.Vector3(0, -0.36, 0.13),
          new THREE.Vector3(0, -0.36, 0.13),
          new THREE.Vector3(0.34, 0.28, 0.13),
        ];
        const vGeo = new THREE.BufferGeometry().setFromPoints(vPts);
        group.add(new THREE.LineSegments(vGeo, innerWireMat));
        wireMaterials.push(innerWireMat);
      } else if (kind === "padlock") {
        const body = new THREE.Mesh(lockBodyGeo, solidMat);
        body.position.y = -0.22;
        const bodyWire = new THREE.LineSegments(lockBodyEdges, wireMat);
        bodyWire.position.y = -0.22;
        const shackle = new THREE.Mesh(lockShackleGeo, solidMat);
        shackle.position.y = 0.18;
        const shackleWireMat = new THREE.LineBasicMaterial({
          color: PALETTE.softWhite,
          transparent: true,
          opacity: baseWireOpacity * 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const shackleEdges = new THREE.EdgesGeometry(lockShackleGeo);
        const shackleWire = new THREE.LineSegments(shackleEdges, shackleWireMat);
        shackleWire.position.y = 0.18;
        const keyhole = new THREE.Mesh(lockKeyholeGeo, solidMat);
        keyhole.rotation.x = Math.PI / 2;
        keyhole.position.set(0, -0.2, 0.02);
        group.add(body, bodyWire, shackle, shackleWire, keyhole);
        wireMaterials.push(shackleWireMat);
      } else if (kind === "cube") {
        group.add(new THREE.Mesh(cubeOuterGeo, solidMat));
        group.add(new THREE.LineSegments(cubeOuterEdges, wireMat));
        const innerMat = new THREE.MeshPhysicalMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: 0.75 * dim,
          transparent: true,
          opacity: 0.34 * dim,
          roughness: 0.15,
          metalness: 0.4,
          depthWrite: false,
        });
        group.add(new THREE.Mesh(cubeInnerGeo, innerMat));
        solidMaterials.push(innerMat);
      } else if (kind === "sphere") {
        group.add(new THREE.LineSegments(sphereEdges, wireMat));
        const core = new THREE.Mesh(cubeInnerGeo, solidMat);
        core.scale.setScalar(0.55);
        group.add(core);
        const ringMat = new THREE.LineBasicMaterial({
          color: accent === "violet" ? PALETTE.cyan : PALETTE.violet,
          transparent: true,
          opacity: baseWireOpacity * 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const ringMesh = new THREE.LineSegments(new THREE.EdgesGeometry(orbitTorusGeo), ringMat);
        ringMesh.rotation.x = Math.PI / 2.4;
        group.add(ringMesh);
        wireMaterials.push(ringMat);
      } else if (kind === "microchip") {
        group.add(new THREE.Mesh(chipBaseGeo, solidMat));
        group.add(new THREE.LineSegments(chipBaseEdges, wireMat));
        const die = new THREE.Mesh(chipDieGeo, solidMat);
        die.position.z = 0.05;
        group.add(die);
        // Subtle perimeter circuit pins
        for (let p = -2; p <= 2; p++) {
          const offset = p * 0.22;
          const topPin = new THREE.Mesh(chipPinGeo, solidMat);
          topPin.position.set(offset, 0.7, 0);
          const botPin = new THREE.Mesh(chipPinGeo, solidMat);
          botPin.position.set(offset, -0.7, 0);
          const leftPin = new THREE.Mesh(chipPinGeo, solidMat);
          leftPin.rotation.z = Math.PI / 2;
          leftPin.position.set(-0.7, offset, 0);
          const rightPin = new THREE.Mesh(chipPinGeo, solidMat);
          rightPin.rotation.z = Math.PI / 2;
          rightPin.position.set(0.7, offset, 0);
          group.add(topPin, botPin, leftPin, rightPin);
        }
      } else {
        // Hexagonal security plate
        group.add(new THREE.Mesh(hexGeo, solidMat));
        group.add(new THREE.LineSegments(hexEdges, wireMat));
      }

      // Soft additive volumetric glow behind object
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: (layer === "foreground" ? 0.34 : 0.22) * dim,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(spriteMat);
      glowSprite.scale.setScalar(2.6);
      group.add(glowSprite);

      // Scanning ring (revealed when cursor approaches closely!)
      const scanMat = new THREE.MeshBasicMaterial({
        color: PALETTE.cyan,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const scanRing = new THREE.Mesh(scanRingGeo, scanMat);
      group.add(scanRing);

      // Light ripple ring (pulses outward when cursor is very close!)
      const rippleMat = new THREE.MeshBasicMaterial({
        color: PALETTE.softWhite,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rippleRing = new THREE.Mesh(rippleRingGeo, rippleMat);
      group.add(rippleRing);

      const parent =
        layer === "foreground" ? fgGroup : layer === "middle" ? midGroup : bgGroup;
      parent.add(group);

      reactiveObjects.push({
        group,
        kind,
        layer,
        basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
        baseScale: scale,
        currentScale: scale,
        currentGlow: 0,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.0045,
          (Math.random() - 0.5) * 0.0065,
          (Math.random() - 0.5) * 0.003
        ),
        floatAmp: new THREE.Vector2(
          0.16 + Math.random() * 0.26,
          0.22 + Math.random() * 0.34
        ),
        floatFreq: 0.3 + Math.random() * 0.42,
        floatPhase: Math.random() * Math.PI * 2,
        wireMaterials,
        solidMaterials,
        glowSprite,
        scanRing,
        rippleRing,
        ripplePhase: Math.random(),
        baseOpacity,
        baseWireOpacity,
        baseColor: new THREE.Color(accentHex),
        hoverColor: new THREE.Color(PALETTE.cyan),
      });
    }

    // Balanced placement keeping center uncluttered for maximum portfolio text readability!
    const desktopObjects: Array<[ObjectKind, DepthLayer, [number, number, number], number, "cyan" | "blue" | "violet"]> = [
      // Foreground Background Layer (outer perimeter framing)
      ["shield", "foreground", [-7.4, 3.1, -1.8], 1.15, "cyan"],
      ["padlock", "foreground", [7.6, -2.5, -2.2], 1.05, "blue"],
      ["sphere", "foreground", [6.8, 2.9, -2.8], 1.25, "cyan"],
      ["cube", "foreground", [-7.2, -3.2, -2.4], 0.95, "violet"],
      ["shield", "foreground", [8.8, 0.4, -3.6], 0.85, "violet"],
      ["padlock", "foreground", [-8.6, 0.1, -3.8], 0.82, "cyan"],

      // Middle Layer (holographic circuit boards, hex frames, data cubes)
      ["microchip", "middle", [-5.4, 4.4, -6.4], 1.15, "blue"],
      ["hex", "middle", [5.1, 4.5, -7.2], 1.2, "cyan"],
      ["cube", "middle", [4.8, -4.4, -6.8], 0.92, "blue"],
      ["microchip", "middle", [-5.2, -4.2, -7.5], 1.05, "violet"],
      ["hex", "middle", [-9.6, 3.6, -8.2], 1.1, "cyan"],
      ["sphere", "middle", [-2.6, -4.8, -9.2], 0.9, "violet"],
      ["hex", "middle", [9.6, -4.0, -8.5], 1.15, "blue"],
      ["cube", "middle", [2.4, 5.2, -9.5], 0.78, "cyan"],

      // Background Layer (distant depth structures)
      ["sphere", "background", [-11.5, -1.8, -14.5], 1.85, "blue"],
      ["hex", "background", [11.8, 2.2, -15.5], 1.9, "violet"],
      ["shield", "background", [0.8, 6.2, -16.5], 1.25, "blue"],
      ["microchip", "background", [-1.6, -6.6, -16.0], 1.35, "cyan"],
    ];

    const tabletObjects = desktopObjects.slice(0, 12);
    const mobileObjects = desktopObjects.slice(0, 7);
    const chosenObjects = isMobile ? mobileObjects : isTablet ? tabletObjects : desktopObjects;

    for (const [kind, layer, pos, scale, accent] of chosenObjects) {
      addReactiveCyberObject(kind, layer, pos, scale, accent);
    }

    // Receding faint digital grid floor & ceiling (BACKGROUND LAYER)
    const gridFloor = new THREE.GridHelper(64, 34, PALETTE.electricBlue, 0x0c2447);
    gridFloor.position.set(0, -7.4, -14);
    (gridFloor.material as THREE.Material).transparent = true;
    (gridFloor.material as THREE.Material).opacity = 0.2 * dim;
    bgGroup.add(gridFloor);

    // Instanced ambient glowing particles across all 3 layers (ultra fast GPU instancing!)
    const particleCount = isMobile ? 90 : isTablet ? 160 : 240;
    const pGeo = new THREE.SphereGeometry(0.038, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({
      color: PALETTE.cyan,
      transparent: true,
      opacity: 0.62 * dim,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const instancedParticles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    const pPositions: THREE.Vector3[] = [];
    const pBase: THREE.Vector3[] = [];
    const pVel: THREE.Vector3[] = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < particleCount; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * 18,
        -2 - Math.random() * 20
      );
      pPositions.push(v.clone());
      pBase.push(v.clone());
      pVel.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.004
        )
      );
      dummy.position.copy(v);
      dummy.scale.setScalar(0.6 + Math.random() * 1.1);
      dummy.updateMatrix();
      instancedParticles.setMatrixAt(i, dummy.matrix);
    }
    instancedParticles.instanceMatrix.needsUpdate = true;
    bgGroup.add(instancedParticles);

    // Binary Code Sprites ("0" and "1") drifting slowly across background
    const binCount = isMobile ? 16 : isTablet ? 28 : 42;
    const binSprites: Array<{ sprite: THREE.Sprite; speed: number; drift: number; phase: number }> = [];
    for (let i = 0; i < binCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: i % 2 === 0 ? binZeroTex : binOneTex,
        transparent: true,
        opacity: (0.14 + Math.random() * 0.16) * dim,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(
        (Math.random() - 0.5) * 28,
        (Math.random() - 0.5) * 16,
        -5 - Math.random() * 14
      );
      const s = 0.28 + Math.random() * 0.26;
      sp.scale.set(s, s, 1);
      bgGroup.add(sp);
      binSprites.push({
        sprite: sp,
        speed: 0.006 + Math.random() * 0.014,
        drift: (Math.random() - 0.5) * 0.003,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Dynamic 3D Network Nodes & Connecting Lines (MIDDLE LAYER)
    const netCount = isMobile ? 16 : isTablet ? 26 : 36;
    const netNodes: Array<{ pos: THREE.Vector3; vel: THREE.Vector3 }> = [];
    const netGeo = new THREE.SphereGeometry(0.068, 8, 8);
    const netMat = new THREE.MeshBasicMaterial({
      color: PALETTE.electricBlue,
      transparent: true,
      opacity: 0.72 * dim,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const netInstanced = new THREE.InstancedMesh(netGeo, netMat, netCount);
    for (let i = 0; i < netCount; i++) {
      const p = new THREE.Vector3(
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 12,
        -4 - Math.random() * 10
      );
      netNodes.push({
        pos: p,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.012,
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.006
        ),
      });
    }
    midGroup.add(netInstanced);

    const maxLines = netCount * 4;
    const linePositions = new Float32Array(maxLines * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: PALETTE.cyan,
      transparent: true,
      opacity: 0.16 * dim,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const networkLines = new THREE.LineSegments(lineGeo, lineMat);
    midGroup.add(networkLines);

    // Passive mouse tracking (NEVER intercepts clicks, inputs, or scrolling!)
    const mouseNdc = new THREE.Vector2(99, 99);
    const smoothMouse = new THREE.Vector2(0, 0);
    let hasMouse = false;
    let scrollY = window.scrollY;

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile || e.pointerType !== "mouse") return;
      mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      hasMouse = true;
    };
    const onPointerLeave = () => {
      hasMouse = false;
      mouseNdc.set(99, 99);
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const tempVec = new THREE.Vector3();
    const mouseWorld = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const renderScene = () => {
      const t = clock.getElapsedTime();

      // Smooth parallax across 3 independent depth layers
      const targetMx = hasMouse && !isMobile ? mouseNdc.x : 0;
      const targetMy = hasMouse && !isMobile ? mouseNdc.y : 0;
      smoothMouse.x += (targetMx - smoothMouse.x) * 0.045;
      smoothMouse.y += (targetMy - smoothMouse.y) * 0.045;

      const scrollShift = Math.min(scrollY * 0.0012, 1.8);
      bgGroup.position.set(smoothMouse.x * 0.25, smoothMouse.y * 0.18 + scrollShift * 0.4, 0);
      midGroup.position.set(smoothMouse.x * 0.6, smoothMouse.y * 0.42 + scrollShift * 0.85, 0);
      fgGroup.position.set(smoothMouse.x * 1.05, smoothMouse.y * 0.72 + scrollShift * 1.2, 0);

      // Slow continuous grid drift
      gridFloor.position.z = -14 + ((t * 0.65) % 1.88);

      // Project mouse into a plane for subtle particle repulsion
      if (hasMouse && !isMobile) {
        mouseWorld.set(mouseNdc.x, mouseNdc.y, 0.5).unproject(camera);
        mouseWorld.sub(camera.position).normalize();
        const distToPlane = -camera.position.z / mouseWorld.z;
        mouseWorld.copy(camera.position).add(mouseWorld.multiplyScalar(distToPlane));
      }

      // Update reactive 3D cyber objects with smooth distance-based interpolation
      for (const obj of reactiveObjects) {
        let repelX = 0;
        let repelY = 0;

        // Compute screen-space proximity between mouse and this 3D object
        let targetGlow = 0;
        if (hasMouse && !isMobile && !reducedMotion) {
          obj.group.getWorldPosition(tempVec);
          tempVec.project(camera);
          const dx = tempVec.x - mouseNdc.x;
          const dy = tempVec.y - mouseNdc.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 0.46) {
            const norm = 1 - dist / 0.46;
            targetGlow = Math.pow(norm, 1.35);
            if (dist > 0.01) {
              // Subtle graceful nudge away from cursor
              repelX = (dx / dist) * targetGlow * 0.42;
              repelY = (dy / dist) * targetGlow * 0.34;
            }
          }
        }

        if (!reducedMotion) {
          const targetX =
            obj.basePos.x +
            Math.sin(t * obj.floatFreq + obj.floatPhase) * obj.floatAmp.x +
            repelX;
          const targetY =
            obj.basePos.y +
            Math.cos(t * obj.floatFreq * 0.85 + obj.floatPhase) * obj.floatAmp.y +
            repelY;
          obj.group.position.x += (targetX - obj.group.position.x) * 0.075;
          obj.group.position.y += (targetY - obj.group.position.y) * 0.075;
        }

        // Smooth lerp (never sudden jumps!)
        obj.currentGlow += (targetGlow - obj.currentGlow) * 0.08;
        const targetScale = obj.baseScale * (1 + obj.currentGlow * 0.36);
        obj.currentScale += (targetScale - obj.currentScale) * 0.085;
        obj.group.scale.setScalar(obj.currentScale);

        // Rotation speeds up gently as cursor gets close
        if (!reducedMotion) {
          const rotMult = 1 + obj.currentGlow * 2.1;
          obj.group.rotation.x += obj.rotSpeed.x * rotMult;
          obj.group.rotation.y += obj.rotSpeed.y * rotMult;
          obj.group.rotation.z += obj.rotSpeed.z * rotMult;
        }

        // Smoothly brighten emissive glow & wireframe edge intensity
        for (const sm of obj.solidMaterials) {
          sm.emissiveIntensity = (0.28 + obj.currentGlow * 1.15) * dim;
          sm.opacity = obj.baseOpacity + obj.currentGlow * 0.22;
        }
        for (const wm of obj.wireMaterials) {
          wm.opacity = Math.min(1, obj.baseWireOpacity + obj.currentGlow * 0.48);
          wm.color.copy(obj.baseColor).lerp(obj.hoverColor, obj.currentGlow * 0.7);
        }
        if (obj.glowSprite) {
          const baseSp = obj.layer === "foreground" ? 0.34 : 0.22;
          obj.glowSprite.material.opacity = (baseSp + obj.currentGlow * 0.45) * dim;
          obj.glowSprite.scale.setScalar(2.6 + obj.currentGlow * 1.45);
        }

        // Soft scanning ring when cursor approaches closely
        if (obj.scanRing) {
          const scanMat = obj.scanRing.material as THREE.MeshBasicMaterial;
          const scanStrength = Math.max(0, (obj.currentGlow - 0.18) / 0.82);
          scanMat.opacity = scanStrength * 0.55;
          obj.scanRing.lookAt(camera.position);
          obj.scanRing.scale.setScalar(0.95 + Math.sin(t * 4 + obj.floatPhase) * 0.08 + scanStrength * 0.25);
        }

        // Expanding light ripple when cursor is very close
        if (obj.rippleRing) {
          const rMat = obj.rippleRing.material as THREE.MeshBasicMaterial;
          if (obj.currentGlow > 0.35) {
            obj.ripplePhase = (obj.ripplePhase + 0.018) % 1;
            const rScale = 1 + obj.ripplePhase * 1.25;
            obj.rippleRing.scale.setScalar(rScale);
            obj.rippleRing.lookAt(camera.position);
            rMat.opacity = (1 - obj.ripplePhase) * obj.currentGlow * 0.45;
          } else {
            rMat.opacity *= 0.9;
          }
        }
      }

      // Update instanced ambient particles (gentle drift + soft mouse repulsion!)
      if (!reducedMotion) {
        for (let i = 0; i < particleCount; i++) {
          const p = pPositions[i];
          const base = pBase[i];
          const v = pVel[i];
          p.add(v);
          if (Math.abs(p.x - base.x) > 1.8) v.x *= -1;
          if (Math.abs(p.y - base.y) > 1.8) v.y *= -1;
          if (Math.abs(p.z - base.z) > 1.2) v.z *= -1;

          // Subtle repulsion when cursor passes near
          let rx = p.x;
          let ry = p.y;
          if (hasMouse && !isMobile) {
            const dx = rx - mouseWorld.x;
            const dy = ry - mouseWorld.y;
            const d = Math.hypot(dx, dy);
            if (d < 3.6 && d > 0.01) {
              const push = (1 - d / 3.6) * 0.85;
              rx += (dx / d) * push;
              ry += (dy / d) * push;
            }
          }

          dummy.position.set(rx, ry, p.z);
          dummy.scale.setScalar(0.7 + Math.sin(t * 1.5 + i) * 0.3);
          dummy.updateMatrix();
          instancedParticles.setMatrixAt(i, dummy.matrix);
        }
        instancedParticles.instanceMatrix.needsUpdate = true;

        // Update binary code sprites drifting upward/downward slowly
        for (const bs of binSprites) {
          bs.sprite.position.y -= bs.speed;
          bs.sprite.position.x += Math.sin(t * 0.5 + bs.phase) * bs.drift;
          if (bs.sprite.position.y < -9) {
            bs.sprite.position.y = 9;
            bs.sprite.position.x = (Math.random() - 0.5) * 28;
          }
        }

        // Update dynamic network nodes & connecting neural edges
        let edgeIdx = 0;
        for (let i = 0; i < netCount; i++) {
          const n = netNodes[i];
          n.pos.add(n.vel);
          if (Math.abs(n.pos.x) > 11.5) n.vel.x *= -1;
          if (Math.abs(n.pos.y) > 6.5) n.vel.y *= -1;
          if (n.pos.z > -3.5 || n.pos.z < -14.5) n.vel.z *= -1;

          dummy.position.copy(n.pos);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          netInstanced.setMatrixAt(i, dummy.matrix);

          for (let j = i + 1; j < netCount && edgeIdx < maxLines; j++) {
            const m = netNodes[j];
            if (n.pos.distanceTo(m.pos) < 4.2) {
              const offset = edgeIdx * 6;
              linePositions[offset] = n.pos.x;
              linePositions[offset + 1] = n.pos.y;
              linePositions[offset + 2] = n.pos.z;
              linePositions[offset + 3] = m.pos.x;
              linePositions[offset + 4] = m.pos.y;
              linePositions[offset + 5] = m.pos.z;
              edgeIdx++;
            }
          }
        }
        netInstanced.instanceMatrix.needsUpdate = true;
        lineGeo.setDrawRange(0, edgeIdx * 2);
        (lineGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderScene);
      }
    };

    renderScene();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      // Clean GPU memory disposal
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments || child instanceof THREE.Sprite) {
          child.geometry?.dispose?.();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose?.();
          }
        }
      });
      cyanGlowTex.dispose();
      blueGlowTex.dispose();
      violetGlowTex.dispose();
      binZeroTex.dispose();
      binOneTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [subtle]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 15% 15%, rgba(23, 107, 255, 0.14), transparent 60%), radial-gradient(ellipse 70% 55% at 88% 22%, rgba(0, 229, 255, 0.11), transparent 58%), radial-gradient(ellipse 65% 55% at 50% 90%, rgba(117, 69, 255, 0.12), transparent 65%), linear-gradient(180deg, #03050B 0%, #050B18 50%, #03050B 100%)",
      }}
    >
      {/* Subtle CSS atmospheric glow layer */}
      <div className="animate-mesh-drift absolute -left-[12%] top-[8%] h-[560px] w-[560px] rounded-full bg-[#176BFF]/14 blur-[140px]" />
      <div
        className="animate-mesh-drift absolute -right-[10%] bottom-[10%] h-[540px] w-[540px] rounded-full bg-[#7545FF]/12 blur-[145px]"
        style={{ animationDelay: "-10s" }}
      />
      {/* Dedicated Three.js 3D WebGL Canvas */}
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
      {/* Soft edge vignette for crisp foreground text readability */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(3,5,11,0.58)_100%)]" />
    </div>
  );
}
