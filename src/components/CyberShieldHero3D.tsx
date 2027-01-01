import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import * as THREE from 'three';
import {
  afterDraw,
  createContactShadowTexture,
  createParticleSpriteTexture,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  prefersReducedMotion,
  supportsWebGL,
} from '../lib/webglUtils';
import type { Language } from '../types';

interface CyberShieldHero3DProps {
  language: Language;
  coursesCount: number;
  toolsCount: number;
  scamGuidesCount: number;
}

/**
 * Generates the iconic curved CyberShield outer silhouette path.
 */
function buildShieldShape(scale = 1): THREE.Shape {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.85 * s);
  shape.bezierCurveTo(0.55 * s, 1.62 * s, 1.15 * s, 1.56 * s, 1.48 * s, 1.38 * s);
  shape.bezierCurveTo(1.52 * s, 0.35 * s, 1.38 * s, -0.58 * s, 0.85 * s, -1.24 * s);
  shape.bezierCurveTo(0.52 * s, -1.64 * s, 0.22 * s, -1.86 * s, 0, -2.02 * s);
  shape.bezierCurveTo(-0.22 * s, -1.86 * s, -0.52 * s, -1.64 * s, -0.85 * s, -1.24 * s);
  shape.bezierCurveTo(-1.38 * s, -0.58 * s, -1.52 * s, 0.35 * s, -1.48 * s, 1.38 * s);
  shape.bezierCurveTo(-1.15 * s, 1.56 * s, -0.55 * s, 1.62 * s, 0, 1.85 * s);
  return shape;
}

/**
 * Samples points along the shield perimeter in 3D to construct an illuminated rim tube.
 */
function buildShieldRimCurve(scale = 1, z = 0): THREE.CatmullRomCurve3 {
  const shape = buildShieldShape(scale);
  const pts2d = shape.getPoints(56);
  const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, z));
  return new THREE.CatmullRomCurve3(pts3d, true, 'catmullrom', 0.2);
}

/**
 * Builds the inner protective crest checkmark shape protruding from the glass shield.
 */
function buildCheckCrestShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.56, 0.04);
  s.lineTo(-0.18, -0.34);
  s.lineTo(0.62, 0.56);
  s.lineTo(0.45, 0.72);
  s.lineTo(-0.18, 0.0);
  s.lineTo(-0.39, 0.21);
  s.closePath();
  return s;
}

export function CyberShieldHero3D({
  language,
  coursesCount,
  toolsCount,
  scamGuidesCount,
}: CyberShieldHero3DProps) {
  const hi = language === 'hi';
  const mountRef = useRef<HTMLDivElement>(null);
  const [webGlReady, setWebGlReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);

  const controlsRef = useRef({ autoSpin: true, exploded: false, resetNonce: 0 });
  controlsRef.current.autoSpin = autoSpin;
  controlsRef.current.exploded = exploded;

  useEffect(() => {
    const rm = prefersReducedMotion();
    setReducedMotion(rm);
    if (!supportsWebGL()) {
      setWebGlReady(false);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(320, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebGlReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 8.6);

    // 3-Point Studio Lighting + Electric Cyan / Subtle Violet Rim Lights
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(5, 6, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x22d3ee, 2.4);
    cyanRim.position.set(-5, 2, -4);
    scene.add(cyanRim);

    const violetRim = new THREE.PointLight(0x8b5cf6, 18, 18, 2);
    violetRim.position.set(4.5, -2.5, 2.8);
    scene.add(violetRim);

    const cyanFill = new THREE.PointLight(0x38bdf8, 10, 14, 2);
    cyanFill.position.set(-3.2, -1.8, 3.6);
    scene.add(cyanFill);

    // Materials library (varied roughness & metalness for realistic silhouette read)
    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x162235,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      reflectivity: 0.95,
      envMapIntensity: 1.4,
    });

    const chromeTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.98,
      roughness: 0.12,
      clearcoat: 0.8,
      envMapIntensity: 1.6,
    });

    const glassCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: isSoftwareGl ? 0.45 : 0.18,
      metalness: 0.12,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.68 : 0.92,
      ior: 1.54,
      thickness: 0.9,
      attenuationColor: new THREE.Color(0x06b6d4),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: isSoftwareGl ? false : true,
      envMapIntensity: 1.65,
    });

    const cyanEdgeGlowMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.6,
      metalness: 0.35,
      roughness: 0.2,
    });

    const violetAccentMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.1,
      metalness: 0.55,
      roughness: 0.3,
    });

    // Root hero assembly group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const shieldGroup = new THREE.Group();
    heroGroup.add(shieldGroup);

    // Part 1: Outer beveled brushed-titanium shield chassis
    const outerShape = buildShieldShape(1.0);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 24,
    });
    outerGeo.center();
    const outerShield = new THREE.Mesh(outerGeo, titaniumMat);
    outerShield.castShadow = !isSoftwareGl;
    outerShield.receiveShadow = !isSoftwareGl;
    shieldGroup.add(outerShield);

    // Part 2: Inner recessed sapphire/cyan optical glass shield plate (front face)
    const innerShape = buildShieldShape(0.8);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 20,
    });
    innerGeo.center();
    const glassPlate = new THREE.Mesh(innerGeo, glassCoreMat);
    glassPlate.position.z = 0.18;
    glassPlate.renderOrder = 2;
    shieldGroup.add(glassPlate);

    // Part 3: Illuminated electric-cyan front perimeter rim tube
    const frontRimGeo = new THREE.TubeGeometry(buildShieldRimCurve(1.01, 0.14), 72, 0.024, 10, true);
    const frontRim = new THREE.Mesh(frontRimGeo, cyanEdgeGlowMat);
    shieldGroup.add(frontRim);

    // Part 4: Matching rear perimeter rim tube (ensures 360° silhouette quality)
    const rearRimGeo = new THREE.TubeGeometry(buildShieldRimCurve(0.95, -0.17), 72, 0.018, 8, true);
    const rearRim = new THREE.Mesh(rearRimGeo, violetAccentMat);
    shieldGroup.add(rearRim);

    // Part 5: Sculpted 3D metallic crest checkmark emblem on the front face
    const crestGeo = new THREE.ExtrudeGeometry(buildCheckCrestShape(), {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    crestGeo.center();
    const crestMesh = new THREE.Mesh(crestGeo, chromeTrimMat);
    crestMesh.position.set(0, 0.08, 0.3);
    crestMesh.renderOrder = 3;
    shieldGroup.add(crestMesh);

    // Part 6: Glowing core halo behind the crest inside the glass
    const coreRingGeo = new THREE.TorusGeometry(0.56, 0.018, 12, 48);
    const coreRing = new THREE.Mesh(coreRingGeo, cyanEdgeGlowMat);
    coreRing.position.set(0, 0.08, 0.25);
    shieldGroup.add(coreRing);

    // Part 7: Rear octagonal armored energy reactor core (gives rich 360° back view)
    const rearCoreGroup = new THREE.Group();
    const rearPlateGeo = new THREE.CylinderGeometry(0.76, 0.9, 0.14, 8);
    rearPlateGeo.rotateX(Math.PI / 2);
    const rearPlate = new THREE.Mesh(rearPlateGeo, titaniumMat);
    rearPlate.position.z = -0.22;
    rearCoreGroup.add(rearPlate);

    const rearGlowRingGeo = new THREE.TorusGeometry(0.46, 0.032, 12, 8);
    const rearGlowRing = new THREE.Mesh(rearGlowRingGeo, cyanEdgeGlowMat);
    rearGlowRing.position.z = -0.3;
    rearCoreGroup.add(rearGlowRing);
    shieldGroup.add(rearCoreGroup);

    // Part 8: 4 symmetric metallic corner anchor fins around shield waist
    const finsGroup = new THREE.Group();
    const finGeo = new THREE.BoxGeometry(0.18, 0.42, 0.08);
    const finConfigs = [
      { x: -1.52, y: 0.55, rz: 0.12 },
      { x: 1.52, y: 0.55, rz: -0.12 },
      { x: -1.24, y: -0.78, rz: -0.45 },
      { x: 1.24, y: -0.78, rz: 0.45 },
    ];
    finConfigs.forEach((cfg) => {
      const fin = new THREE.Mesh(finGeo, chromeTrimMat);
      fin.position.set(cfg.x, cfg.y, 0.0);
      fin.rotation.z = cfg.rz;
      finsGroup.add(fin);
    });
    shieldGroup.add(finsGroup);

    // Part 9: Dual counter-rotating segmented holographic orbital rings
    const ringsGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(2.38, 0.014, 12, 120);
    const outerRing = new THREE.Mesh(
      outerRingGeo,
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.72,
        roughness: 0.25,
        metalness: 0.6,
      })
    );
    outerRing.rotation.x = Math.PI * 0.38;
    outerRing.rotation.y = Math.PI * 0.08;
    ringsGroup.add(outerRing);

    const arcGeoA = new THREE.TorusGeometry(2.54, 0.028, 10, 40, Math.PI * 0.42);
    const arcA = new THREE.Mesh(arcGeoA, cyanEdgeGlowMat);
    outerRing.add(arcA);

    const arcGeoB = new THREE.TorusGeometry(2.54, 0.028, 10, 40, Math.PI * 0.42);
    const arcB = new THREE.Mesh(arcGeoB, violetAccentMat);
    arcB.rotation.z = Math.PI;
    outerRing.add(arcB);

    const innerOrbitGeo = new THREE.TorusGeometry(2.05, 0.011, 10, 96);
    const innerOrbit = new THREE.Mesh(
      innerOrbitGeo,
      new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x7c3aed,
        emissiveIntensity: 1.0,
        transparent: true,
        opacity: 0.58,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    innerOrbit.rotation.x = -Math.PI * 0.32;
    innerOrbit.rotation.y = Math.PI * 0.14;
    ringsGroup.add(innerOrbit);

    // Subtle wireframe gyro tick ring
    const tickPts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r0 = 2.7;
      const r1 = i % 4 === 0 ? 2.86 : 2.78;
      tickPts.push(new THREE.Vector3(Math.cos(a) * r0, Math.sin(a) * r0, 0));
      tickPts.push(new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, 0));
    }
    const tickGeo = new THREE.BufferGeometry().setFromPoints(tickPts);
    const tickMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.35,
    });
    const tickRing = new THREE.LineSegments(tickGeo, tickMat);
    tickRing.rotation.x = Math.PI * 0.42;
    ringsGroup.add(tickRing);
    heroGroup.add(ringsGroup);

    // Part 10: Orbiting 3D security node constellation (InstancedMesh) + digital network lines
    const nodeCount = 24;
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.9,
      metalness: 0.8,
      roughness: 0.2,
    });
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    const nodePositions: THREE.Vector3[] = [];
    const nodeColor = new THREE.Color();

    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.55 + (i % 3) * 0.28;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi) * 0.88;
      const z = radius * Math.sin(phi) * Math.sin(theta);
      nodePositions.push(new THREE.Vector3(x, y, z));

      dummy.position.set(x, y, z);
      const sc = 0.72 + (i % 4) * 0.22;
      dummy.scale.setScalar(sc);
      dummy.rotation.set(i * 0.4, i * 0.7, 0);
      dummy.updateMatrix();
      nodeInstanced.setMatrixAt(i, dummy.matrix);

      nodeColor.setHex(i % 3 === 0 ? 0xa78bfa : i % 2 === 0 ? 0x22d3ee : 0xe2e8f0);
      nodeInstanced.setColorAt(i, nodeColor);
    }
    nodeInstanced.instanceMatrix.needsUpdate = true;
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    nodeInstanced.computeBoundingSphere();

    const networkGroup = new THREE.Group();
    networkGroup.add(nodeInstanced);

    // Connect nearby constellation nodes with delicate cyan/violet network threads
    const netPts: number[] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.2) {
          netPts.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const netGeo = new THREE.BufferGeometry();
    netGeo.setAttribute('position', new THREE.Float32BufferAttribute(netPts, 3));
    const netMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
    });
    const netLines = new THREE.LineSegments(netGeo, netMat);
    networkGroup.add(netLines);
    heroGroup.add(networkGroup);

    // Part 11: Atmospheric localized star/data particle swarm
    const pCount = isSoftwareGl ? 90 : 180;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pPalette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0x60a5fa),
      new THREE.Color(0xa78bfa),
      new THREE.Color(0xe2e8f0),
    ];
    for (let i = 0; i < pCount; i++) {
      const r = 2.6 + Math.random() * 2.8;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pPos[i * 3 + 1] = r * Math.cos(ph) * 0.85;
      pPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      const c = pPalette[i % pPalette.length];
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pSprite = createParticleSpriteTexture();
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: pSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particleSwarm = new THREE.Points(pGeo, pMat);
    heroGroup.add(particleSwarm);

    // Part 12: Grounding soft radial contact shadow plane beneath the hovering shield
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.42;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer + Scroll state (ref-based — zero React re-renders per frame)
    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      pointer.ty = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(300, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let spinAngle = -0.32;
    let lastResetNonce = controlsRef.current.resetNonce;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (controlsRef.current.resetNonce !== lastResetNonce) {
        lastResetNonce = controlsRef.current.resetNonce;
        spinAngle = -0.32;
        pointer.tx = 0;
        pointer.ty = 0;
      }

      if (!rm) {
        elapsed += dt;
        if (controlsRef.current.autoSpin) {
          spinAngle += dt * 0.42; // Smooth continuous 360° Y-axis rotation
        }
      }

      // Smooth pointer damping
      pointer.cx = THREE.MathUtils.damp(pointer.cx, pointer.tx, 4.0, dt);
      pointer.cy = THREE.MathUtils.damp(pointer.cy, pointer.ty, 4.0, dt);

      // Scroll-linked camera glide (hero pulls smoothly back and tilts as you scroll down)
      const scrollY = window.scrollY;
      const scrollNorm = THREE.MathUtils.clamp(scrollY / 900, 0, 1);

      // Natural harmonic float + continuous 360° shield rotation (cleared cleanly above bottom dock)
      heroGroup.position.y = rm ? 0.22 : 0.22 + Math.sin(elapsed * 1.4) * 0.12;
      shieldGroup.rotation.y = spinAngle + pointer.cx * 0.34;
      shieldGroup.rotation.x = pointer.cy * 0.18 + Math.sin(elapsed * 0.7) * 0.04;
      shieldGroup.rotation.z = -pointer.cx * 0.05;

      // Smooth Exploded-Layer separation when toggled
      const exp = controlsRef.current.exploded ? 1 : 0;
      glassPlate.position.z = THREE.MathUtils.damp(glassPlate.position.z, 0.18 + exp * 0.52, 5, dt);
      crestMesh.position.z = THREE.MathUtils.damp(crestMesh.position.z, 0.3 + exp * 0.92, 5, dt);
      coreRing.position.z = THREE.MathUtils.damp(coreRing.position.z, 0.25 + exp * 0.72, 5, dt);
      frontRim.position.z = THREE.MathUtils.damp(frontRim.position.z, exp * 0.28, 5, dt);
      rearRim.position.z = THREE.MathUtils.damp(rearRim.position.z, -exp * 0.32, 5, dt);
      rearCoreGroup.position.z = THREE.MathUtils.damp(rearCoreGroup.position.z, -exp * 0.62, 5, dt);
      finsGroup.scale.setScalar(THREE.MathUtils.damp(finsGroup.scale.x, 1 + exp * 0.16, 5, dt));

      // Counter-rotating holographic orbital rings & digital network
      outerRing.rotation.z = elapsed * 0.28;
      innerOrbit.rotation.z = -elapsed * 0.36;
      tickRing.rotation.z = elapsed * 0.12;
      networkGroup.rotation.y = -elapsed * 0.14 + pointer.cx * 0.22;
      networkGroup.rotation.x = elapsed * 0.06 + pointer.cy * 0.14;
      particleSwarm.rotation.y = elapsed * 0.08;

      // Subtle camera depth transition driven by scroll
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.cx * 0.42, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 - pointer.cy * 0.28 + scrollNorm * 0.75, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.6 + scrollNorm * 2.1, 3.2, dt);
      camera.lookAt(0, 0.05, 0);

      // Pulse contact shadow gently with vertical float
      shadowPlane.scale.setScalar(0.95 - (heroGroup.position.y - 0.1) * 0.25);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else if (!rm) {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      resizeObserver.disconnect();
      disposeObjectTree(scene);
      envTex.dispose();
      pSprite.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-300/60 bg-[#040912] shadow-[0_24px_60px_-24px_rgba(2,132,199,0.28)] sm:min-h-[430px] dark:border-cyan-500/20 dark:shadow-[0_28px_72px_-28px_rgba(0,0,0,0.85)]"
      aria-label={
        hi
          ? 'इंटरैक्टिव 3D WebGL CyberShield AI सुरक्षा ढाल'
          : 'Interactive 3D WebGL CyberShield AI metallic and glass security shield'
      }
    >
      {/* Subtle radial atmospheric depth inside stage (no heavy texture blocking WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(14,165,233,0.18)_0%,rgba(76,29,149,0.08)_46%,rgba(4,9,18,0.96)_84%)]"
      />
      <div aria-hidden="true" className="cs-depth-grid pointer-events-none absolute inset-0 opacity-20" />

      {/* Top specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/65 to-transparent"
      />

      {/* Precision hairline corner brackets */}
      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 start-3.5 h-3.5 w-3.5 border-t border-s border-cyan-300/45" />
      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 end-3.5 h-3.5 w-3.5 border-t border-e border-cyan-300/45" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 start-3.5 h-3.5 w-3.5 border-b border-s border-cyan-300/45" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 end-3.5 h-3.5 w-3.5 border-b border-e border-cyan-300/45" />

      {/* Dedicated isolated WebGL Canvas mount container */}
      {webGlReady ? (
        <div
          ref={mountRef}
          className="relative z-10 h-full min-h-[380px] w-full flex-1 cursor-grab active:cursor-grabbing sm:min-h-[430px]"
        />
      ) : (
        /* Graceful fallback for unsupported WebGL devices */
        <div className="relative z-10 flex min-h-[380px] flex-1 flex-col items-center justify-center p-8 text-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-cyan-300/40 bg-slate-950/80">
            <ShieldCheck className="h-14 w-14 text-cyan-300" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="mt-5 font-mono-code text-xs text-slate-300">
            {hi ? 'WebGL उपलब्ध नहीं — हल्का 2D दृश्य सक्रिय' : 'WebGL unavailable — lightweight view active'}
          </p>
        </div>
      )}

      {/* Minimal top-left static spec label (no pulsating dots, solid translucent rgba) */}
      <div className="pointer-events-none absolute top-4 start-6 z-20 hidden sm:block">
        <p className="font-mono-code text-[11px] font-medium tracking-wide text-cyan-200/80">
          {reducedMotion ? '360° Defense Shield · Static' : '360° Defense Shield'}
        </p>
      </div>

      {/* Unified Collapsible Bottom Micro-Dock (Zero center viewport occlusion, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
        {dockOpen && webGlReady && (
          <div
            role="toolbar"
            aria-label={hi ? '3D ढाल नियंत्रण' : '3D shield controls'}
            className="pointer-events-auto mb-2 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-cyan-400/25 bg-[rgba(7,13,24,0.9)] px-3 py-2 text-[11px] font-medium text-slate-200 shadow-lg"
          >
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors ${
                autoSpin
                  ? 'bg-cyan-400/18 text-cyan-200 border border-cyan-400/35'
                  : 'border border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {autoSpin ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
              {autoSpin ? (hi ? 'रोकें' : 'Pause') : hi ? 'घुमाएँ' : 'Spin'}
            </button>
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors ${
                exploded
                  ? 'bg-violet-500/22 text-violet-200 border border-violet-400/40'
                  : 'border border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Layers className="h-3 w-3" aria-hidden="true" />
              {exploded ? (hi ? 'परतें जोड़ें' : 'Assemble') : hi ? 'परतें खोलें' : 'Explode'}
            </button>
            <button
              type="button"
              onClick={() => {
                setExploded(false);
                setAutoSpin(true);
                controlsRef.current.resetNonce += 1;
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 px-2.5 py-1.5 text-slate-300 transition-colors hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              {hi ? 'रीसेट' : 'Reset'}
            </button>
          </div>
        )}

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="grid grid-cols-3 divide-x divide-slate-600/35 overflow-hidden rounded-lg border border-slate-500/25 bg-[rgba(7,13,24,0.88)] text-[11px] font-medium tabular-nums text-slate-200">
            <span className="px-3 py-1.5 text-center font-mono-code">
              {toolsCount} {hi ? 'टूल' : 'Tools'}
            </span>
            <span className="px-3 py-1.5 text-center font-mono-code text-cyan-200">
              {hi ? 'लोकल' : 'Local'}
            </span>
            <span className="px-3 py-1.5 text-center font-mono-code">
              {coursesCount} {hi ? 'कोर्स' : 'Courses'}
            </span>
          </div>
          {webGlReady && (
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              aria-expanded={dockOpen}
              aria-label={dockOpen ? (hi ? '3D नियंत्रण छुपाएँ' : 'Hide 3D controls') : hi ? '3D नियंत्रण दिखाएँ' : 'Show 3D controls'}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-cyan-400/25 bg-[rgba(7,13,24,0.88)] px-2 text-[11px] font-medium text-cyan-200 transition-colors hover:border-cyan-300/55 hover:bg-slate-800/90"
            >
              {dockOpen ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{dockOpen ? (hi ? 'छुपाएँ' : 'Hide') : '3D'}</span>
            </button>
          )}
        </div>
        <span className="sr-only">
          {coursesCount} courses and {scamGuidesCount} scam guides
        </span>
      </div>
    </div>
  );
}
