import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/webglUtils';

gsap.registerPlugin(ScrollTrigger);

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  featured?: boolean;
  onClick?: () => void;
  asButton?: boolean;
}

/**
 * Interactive 3D perspective card with subtle pointer-reactive tilt and specular
 * hairline tracking. Falls back cleanly under prefers-reduced-motion and touch.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 4.2,
  featured = false,
  onClick,
  asButton = false,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement & HTMLButtonElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 2 * maxTilt;
    const rx = (0.5 - py) * 2 * maxTilt;
    el.style.setProperty('--tilt-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--glow-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glow-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glow-opacity', '1');
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.style.setProperty('--glow-opacity', '0');
  };

  const baseClass = `cs-tilt-card cs-hairline-card ${featured ? 'cs-hairline-card-featured' : ''} ${className}`;

  if (asButton) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={baseClass}
      >
        <span className="cs-tilt-glare" aria-hidden="true" />
        {children}
      </button>
    );
  }

  return (
    <div
      ref={ref}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={baseClass}
    >
      <span className="cs-tilt-glare" aria-hidden="true" />
      {children}
    </div>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  strength?: number;
  ariaLabel?: string;
}

/**
 * Tactile CTA button with gentle magnetic pointer pull (compositor-only translate).
 */
export function MagneticButton({
  children,
  className = '',
  onClick,
  type = 'button',
  strength = 4.5,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch' || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 * strength;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2 * strength;
    el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`cs-magnetic-btn ${className}`}
    >
      {children}
    </button>
  );
}

interface ScrollRevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  staggerChildren?: boolean;
}

/**
 * GSAP ScrollTrigger-powered 3D depth reveal for sections and card grids.
 * Safe against prefers-reduced-motion and cleans up cleanly on unmount.
 */
export function ScrollRevealSection({
  children,
  className = '',
  delay = 0,
  staggerChildren = false,
}: ScrollRevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.92, y: 24, rotateX: 3 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.72,
          delay,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );

      if (staggerChildren) {
        const items = el.querySelectorAll('[data-reveal-item]');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0.85, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.06,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      }
    }, el);

    return () => ctx.revert();
  }, [delay, staggerChildren]);

  return (
    <div ref={ref} style={{ transformOrigin: 'center top', transformPerspective: '1100px' } as React.CSSProperties} className={className}>
      {children}
    </div>
  );
}
