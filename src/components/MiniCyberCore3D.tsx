import { useEffect, useRef, useState } from 'react';
import { Layers, Radar, Shield, Sparkles, Terminal } from 'lucide-react';
import * as THREE from 'three';
import {
  afterDraw,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  prefersReducedMotion,
  supportsWebGL,
} from '../lib/webglUtils';

export type CyberCoreVariant = 'command' | 'scanner' | 'helix' | 'stack' | 'beacon';

interface MiniCyberCore3DProps {
  variant: CyberCoreVariant;
  className?: string;
  label?: string;
}

const FALLBACK_ICONS: Record<CyberCoreVariant, typeof Shield> = {
  command: Radar,
  scanner: Terminal,
  helix: Sparkles,
  stack: Layers,
  beacon: Shield,
};

/**
 * Compact, genuinely rendered Three.js 3D viewport tailored to inner CyberShield AI pages
 * (Dashboard command sphere, Workbench diagnostic gimbal, Academy knowledge helix,
 * Solutions 4-layer architecture stack, Scams defensive beacon).
 */
export function MiniCyberCore3D({ variant, className = '', label }: MiniCyberCore3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (!supportsWebGL()) {
      setFallback(true);
      return;
    }
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const rm = prefersReducedMotion();
    const width = Math.max(120, container.clientWidth);
    const height = Math.max(120, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, variant === 'stack' ? 1.9 : 0.45, variant === 'helix' ? 6.4 : 6.0);
    camera.lookAt(0, 0, 0);

    // Balanced lighting
    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.0));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(4, 5, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x22d3ee, 2.2);
    rim.position.set(-4, -1, -3);
    scene.add(rim);

    // Shared PBR materials
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.6,
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x0891b2,
      emissiveIntensity: 1.25,
      metalness: 0.5,
      roughness: 0.2,
    });
    const violetMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.95,
      metalness: 0.5,
      roughness: 0.26,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.08,
      roughness: 0.12,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      depthWrite: false,
    });

    const root = new THREE.Group();
    scene.add(root);

    // Animated sub-parts references
    let ringA: THREE.Object3D | null = null;
    let ringB: THREE.Object3D | null = null;
    const layers: THREE.Object3D[] = [];

    if (variant === 'command') {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), glassMat);
      root.add(core);
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.02, 1)),
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 })
      );
      root.add(wire);
      const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), cyanMat);
      root.add(inner);

      const rA = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.032, 10, 64), cyanMat);
      rA.rotation.x = Math.PI * 0.36;
      root.add(rA);
      ringA = rA;

      const rB = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.02, 10, 64), violetMat);
      rB.rotation.x = -Math.PI * 0.3;
      rB.rotation.y = Math.PI * 0.2;
      root.add(rB);
      ringB = rB;
    } else if (variant === 'scanner') {
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 0), metalMat);
      root.add(prism);
      const prismWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.98, 0)),
        new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
      );
      root.add(prismWire);

      const gA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.04, 12, 60), metalMat);
      const gAAccent = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.048, 8, 24, Math.PI * 0.4), cyanMat);
      gA.add(gAAccent);
      root.add(gA);
      ringA = gA;

      const gB = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.024, 10, 60), violetMat);
      gB.rotation.y = Math.PI / 2;
      root.add(gB);
      ringB = gB;
    } else if (variant === 'helix') {
      const count = 16;
      const beadGeo = new THREE.SphereGeometry(0.11, 14, 14);
      const rungGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.35, 8);
      rungGeo.rotateZ(Math.PI / 2);

      for (let i = 0; i < count; i++) {
        const y = (i - (count - 1) / 2) * 0.22;
        const angle = i * 0.48;
        const holder = new THREE.Group();
        holder.position.y = y;
        holder.rotation.y = angle;

        const a = new THREE.Mesh(beadGeo, i % 2 === 0 ? cyanMat : violetMat);
        a.position.x = -0.68;
        const b = new THREE.Mesh(beadGeo, i % 2 === 0 ? violetMat : cyanMat);
        b.position.x = 0.68;
        const rung = new THREE.Mesh(rungGeo, metalMat);
        holder.add(a, b, rung);
        root.add(holder);
        layers.push(holder);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.018, 10, 64), cyanMat);
      halo.rotation.x = Math.PI * 0.48;
      root.add(halo);
      root.scale.setScalar(0.8);
      root.rotation.z = 0.22;
      ringA = halo;
    } else if (variant === 'stack') {
      const slabGeo = new THREE.BoxGeometry(2.15, 0.18, 2.15);
      const edgeGeo = new THREE.EdgesGeometry(slabGeo);
      const stackColors = [0x22d3ee, 0x38bdf8, 0x818cf8, 0xa78bfa];
      for (let i = 0; i < 4; i++) {
        const g = new THREE.Group();
        g.position.y = (i - 1.5) * 0.68;
        const slab = new THREE.Mesh(slabGeo, i === 3 ? glassMat : metalMat);
        const outline = new THREE.LineSegments(
          edgeGeo,
          new THREE.LineBasicMaterial({ color: stackColors[i], transparent: true, opacity: i === 3 ? 0.5 : 0.9 })
        );
        g.add(slab, outline);
        root.add(g);
        layers.push(g);
      }
      // Vertical connector fiber beams
      const beamGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.35, 8);
      for (const [bx, bz] of [
        [-0.85, -0.85],
        [0.85, -0.85],
        [-0.85, 0.85],
        [0.85, 0.85],
      ]) {
        const beam = new THREE.Mesh(beamGeo, cyanMat);
        beam.position.set(bx, 0, bz);
        root.add(beam);
      }
    } else {
      // beacon
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.55, 6), glassMat);
      crystal.position.y = 0.42;
      const lower = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.95, 6), metalMat);
      lower.rotation.x = Math.PI;
      lower.position.y = -0.82;
      const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.04, 12, 6), cyanMat);
      midRing.rotation.x = Math.PI / 2;
      midRing.position.y = -0.3;
      root.add(crystal, lower, midRing);
      ringA = midRing;
      const outer = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.02, 10, 64), violetMat);
      outer.rotation.x = Math.PI * 0.34;
      root.add(outer);
      ringB = outer;
    }

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = container.getBoundingClientRect();
      pointer.tx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      pointer.ty = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerleave', onLeave);

    const onResize = () => {
      const w = Math.max(100, container.clientWidth);
      const h = Math.max(100, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!rm) elapsed += dt;

      pointer.cx = THREE.MathUtils.damp(pointer.cx, pointer.tx, 4, dt);
      pointer.cy = THREE.MathUtils.damp(pointer.cy, pointer.ty, 4, dt);

      root.rotation.y = elapsed * (variant === 'stack' ? 0.32 : 0.45) + pointer.cx * 0.4;
      root.rotation.x = pointer.cy * 0.25 + (variant === 'stack' ? 0.08 : 0);
      root.position.y = rm ? 0 : Math.sin(elapsed * 1.6) * 0.09;

      if (ringA) ringA.rotation.z = elapsed * 0.5;
      if (ringB) ringB.rotation.z = -elapsed * 0.38;

      if (variant === 'stack') {
        layers.forEach((l, i) => {
          l.position.y = (i - 1.5) * 0.68 + Math.sin(elapsed * 1.4 + i * 0.7) * 0.06;
        });
      } else if (variant === 'helix') {
        layers.forEach((l, i) => {
          l.rotation.y = i * 0.48 + elapsed * 0.3;
        });
      }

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
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      ro.disconnect();
      disposeObjectTree(scene);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  const FallbackIcon = FALLBACK_ICONS[variant];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-300/60 bg-[#050b16] dark:border-cyan-500/20 ${className}`}
      aria-label={label ?? `3D ${variant} visualization`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.16),rgba(109,40,217,0.08)_50%,transparent_80%)]"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/55 to-transparent" />
      {fallback ? (
        <div className="flex h-full min-h-[160px] items-center justify-center">
          <FallbackIcon className="h-12 w-12 text-cyan-300" strokeWidth={1.5} aria-hidden="true" />
        </div>
      ) : (
        <div ref={mountRef} className="relative z-10 h-full min-h-[160px] w-full" />
      )}
    </div>
  );
}
