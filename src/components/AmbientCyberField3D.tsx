import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createParticleSpriteTexture,
  detectSoftwareGl,
  disposeObjectTree,
  prefersReducedMotion,
  supportsWebGL,
} from '../lib/webglUtils';
import type { ThemeMode } from '../types';

interface AmbientCyberField3DProps {
  theme: ThemeMode;
}

const _pointerTarget = { x: 0, y: 0 };

/**
 * Full-viewport subtle 3D WebGL atmosphere rendered behind every page in CyberShield AI.
 * Provides deep obsidian/navy space, drifting cyan/violet/silver particles, a subtle
 * rotating distant cyber polyhedron lattice, and a receding perspective floor grid.
 * Automatically adapts to Light/Dark themes, mobile GPU limits, software WebGL pacing,
 * and prefers-reduced-motion.
 */
export function AmbientCyberField3D({ theme }: AmbientCyberField3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !supportsWebGL() || prefersReducedMotion()) return;

    const isSoftwareGl = detectSoftwareGl();
    const isMobile = window.innerWidth < 768;
    const width = window.innerWidth;
    const height = window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / Math.max(1, height), 0.1, 120);
    camera.position.set(0, 1.2, 22);

    // 1. Ambient drifting particle field (cyan, neon blue, subtle violet, metallic silver)
    const count = isMobile ? 160 : 320;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const paletteDark = [
      new THREE.Color('#22d3ee'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#818cf8'),
      new THREE.Color('#cbd5e1'),
    ];
    const paletteLight = [
      new THREE.Color('#0284c7'),
      new THREE.Color('#0369a1'),
      new THREE.Color('#6366f1'),
      new THREE.Color('#64748b'),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 38 - 6;
      const c = (themeRef.current === 'dark' ? paletteDark : paletteLight)[i % 4];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const spriteTex = createParticleSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.34 : 0.42,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.45 : 0.24,
      depthWrite: false,
      blending: themeRef.current === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 2. Far-background slowly rotating wireframe geometric sentinels
    const geoGroup = new THREE.Group();
    const icoGeo = new THREE.IcosahedronGeometry(7.5, 1);
    const icoEdges = new THREE.EdgesGeometry(icoGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: themeRef.current === 'dark' ? 0x22d3ee : 0x0284c7,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.08 : 0.055,
    });
    const sentinelA = new THREE.LineSegments(icoEdges, edgeMat);
    sentinelA.position.set(-16, 6, -18);
    geoGroup.add(sentinelA);

    const octGeo = new THREE.OctahedronGeometry(5.2, 0);
    const octEdges = new THREE.EdgesGeometry(octGeo);
    const edgeMatViolet = new THREE.LineBasicMaterial({
      color: themeRef.current === 'dark' ? 0x8b5cf6 : 0x4f46e5,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.08 : 0.05,
    });
    const sentinelB = new THREE.LineSegments(octEdges, edgeMatViolet);
    sentinelB.position.set(17, -7, -15);
    geoGroup.add(sentinelB);
    scene.add(geoGroup);

    // 3. Subtle distant receding cyber horizon grid
    const grid = new THREE.GridHelper(
      90,
      36,
      themeRef.current === 'dark' ? 0x0891b2 : 0x94a3b8,
      themeRef.current === 'dark' ? 0x1e293b : 0xcbd5e1
    );
    grid.position.set(0, -14, -14);
    grid.material.transparent = true;
    (grid.material as THREE.Material).opacity = themeRef.current === 'dark' ? 0.22 : 0.14;
    scene.add(grid);

    // Cleanup helper geometries used to generate edges
    icoGeo.dispose();
    octGeo.dispose();

    const onPointerMove = (e: PointerEvent) => {
      _pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      _pointerTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let appliedTheme: ThemeMode = themeRef.current;

    const applyThemePalette = (t: ThemeMode) => {
      const isDark = t === 'dark';
      particleMat.opacity = isDark ? 0.45 : 0.24;
      particleMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      particleMat.needsUpdate = true;
      edgeMat.color.setHex(isDark ? 0x22d3ee : 0x0284c7);
      edgeMat.opacity = isDark ? 0.08 : 0.055;
      edgeMatViolet.color.setHex(isDark ? 0x8b5cf6 : 0x4f46e5);
      edgeMatViolet.opacity = isDark ? 0.08 : 0.05;
      (grid.material as THREE.Material).opacity = isDark ? 0.22 : 0.14;
      const colAttr = particleGeo.getAttribute('color') as THREE.BufferAttribute;
      const pal = isDark ? paletteDark : paletteLight;
      for (let i = 0; i < count; i++) {
        const c = pal[i % 4];
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colAttr.needsUpdate = true;
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (themeRef.current !== appliedTheme) {
        appliedTheme = themeRef.current;
        applyThemePalette(appliedTheme);
      }

      const scrollFactor = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight || 1));

      // Gentle continuous motion + damped parallax
      particles.rotation.y = elapsed * 0.025 + _pointerTarget.x * 0.06;
      particles.rotation.x = Math.sin(elapsed * 0.08) * 0.04 + _pointerTarget.y * 0.04;
      sentinelA.rotation.x = elapsed * 0.06;
      sentinelA.rotation.y = elapsed * 0.09;
      sentinelB.rotation.x = -elapsed * 0.05;
      sentinelB.rotation.z = elapsed * 0.07;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _pointerTarget.x * 1.1, 2.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.2 - _pointerTarget.y * 0.7 - scrollFactor * 2.8, 2.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 22 - scrollFactor * 3.5, 2.2, dt);
      camera.lookAt(0, -scrollFactor * 1.5, -10);

      grid.position.z = -14 + ((elapsed * 0.65) % 2.5);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposeObjectTree(scene);
      spriteTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
