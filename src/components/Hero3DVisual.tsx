import { CyberShieldHero3D } from './CyberShieldHero3D';
import type { Language } from '../types';

interface Hero3DVisualProps {
  language: Language;
  coursesCount: number;
  toolsCount: number;
  scamGuidesCount: number;
}

/**
 * Wrapper preserving the existing Hero3DVisual component interface while rendering
 * the genuine interactive Three.js WebGL CyberShield AI shield.
 */
export function Hero3DVisual(props: Hero3DVisualProps) {
  return <CyberShieldHero3D {...props} />;
}
