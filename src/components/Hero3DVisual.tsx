import { useEffect, useRef, useState } from 'react';
import { Cpu, Lock, ShieldCheck } from 'lucide-react';
import type { Language } from '../types';

interface Hero3DVisualProps {
  language: Language;
  coursesCount: number;
  toolsCount: number;
  scamGuidesCount: number;
}

export function Hero3DVisual({
  language,
  coursesCount,
  toolsCount,
  scamGuidesCount,
}: Hero3DVisualProps) {
  const hi = language === 'hi';
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 8).toFixed(2)),
      ry: Number((px * 10).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      className="cs-perspective relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-[#080F1A] shadow-xl dark:border-sky-900/50"
      aria-label={
        hi
          ? 'इंटरैक्टिव 3D साइबर सुरक्षा ढाल और रक्षात्मक परतें'
          : 'Interactive 3D cybersecurity shield illustration showing local protection layers'
      }
    >
      {/* Existing high-craft hero texture backdrop */}
      <img
        src="/src/assets/images/hero_cybershield_1798278635502.jpg"
        alt={
          hi
            ? 'डिजिटल सुरक्षा दर्शाती ज्यामितीय ढाल की पृष्ठभूमि छवि'
            : 'Layered geometric cybersecurity shield backdrop representing digital protection'
        }
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#060C16]/90 via-[#0B172A]/60 to-violet-950/35"
        aria-hidden="true"
      />

      {/* Subtle architectural grid lines */}
      <div
        className="cs-depth-grid pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
      />

      {/* Lightweight GPU-composited 3D interactive plane */}
      <div
        className="cs-preserve-3d relative flex h-full min-h-[300px] flex-col items-center justify-center p-6 transition-transform duration-200 ease-out"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Outer rotating orbital ring */}
        <div
          aria-hidden="true"
          className="cs-orbit-ring absolute h-56 w-56 rounded-full border border-cyan-400/25 sm:h-64 sm:w-64"
        />
        <div
          aria-hidden="true"
          className="cs-orbit-ring-reverse absolute h-44 w-44 rounded-full border border-violet-400/25 sm:h-52 sm:w-52"
        />

        {/* Floating ambient nodes (quiet, slow CSS drift, zero blinking status dots) */}
        <div
          aria-hidden="true"
          className="cs-float-slow absolute top-10 left-10 hidden h-2 w-2 rounded-full bg-cyan-300/60 sm:block"
        />
        <div
          aria-hidden="true"
          className="cs-float-reverse absolute right-12 bottom-16 hidden h-1.5 w-1.5 rounded-full bg-violet-300/60 sm:block"
        />

        {/* Central 3D glass shield emblem */}
        <div
          className="relative flex h-28 w-28 items-center justify-center rounded-2xl border border-sky-400/40 bg-slate-950/60 shadow-[0_0_50px_-10px_rgba(34,211,238,0.45)] backdrop-blur-md sm:h-32 sm:w-32"
          style={{ transform: 'translateZ(36px)' }}
        >
          <ShieldCheck className="h-14 w-14 text-cyan-300 sm:h-16 sm:w-16" strokeWidth={1.6} aria-hidden="true" />
        </div>

        {/* Lower architectural glass strip (factual platform layers only — no fake metrics) */}
        <div
          className="mt-7 grid w-full max-w-sm grid-cols-3 gap-2.5"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="rounded-lg border border-sky-400/20 bg-slate-950/65 px-3 py-2.5 text-center backdrop-blur-md">
            <Cpu className="mx-auto h-4 w-4 text-cyan-300" aria-hidden="true" />
            <p className="mt-1 font-mono-code text-xs font-semibold text-slate-100">
              {toolsCount} {hi ? 'टूल' : 'Tools'}
            </p>
          </div>
          <div className="rounded-lg border border-violet-400/20 bg-slate-950/65 px-3 py-2.5 text-center backdrop-blur-md">
            <Lock className="mx-auto h-4 w-4 text-violet-300" aria-hidden="true" />
            <p className="mt-1 font-mono-code text-xs font-semibold text-slate-100">
              {hi ? 'लोकल' : 'Local'}
            </p>
          </div>
          <div className="rounded-lg border border-sky-400/20 bg-slate-950/65 px-3 py-2.5 text-center backdrop-blur-md">
            <ShieldCheck className="mx-auto h-4 w-4 text-sky-300" aria-hidden="true" />
            <p className="mt-1 font-mono-code text-xs font-semibold text-slate-100">
              {coursesCount} {hi ? 'कोर्स' : 'Courses'}
            </p>
            <p className="sr-only">
              {coursesCount} courses and {scamGuidesCount} scam guides
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
