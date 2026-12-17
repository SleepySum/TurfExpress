'use client';

import React, { useEffect, useRef } from 'react';
import { useTurf } from '@/context/TurfContext';

interface RunnerConfig {
  id: number;
  xStartPct: number;
  xEndPct: number;
  centerPct: number;
  delayMs: number;
  durationMs: number;
  jerseyColor: string;
  trimColor: string;
}

// 7 parallel lanes covering 0%..100% seamlessly (no subpixel gaps)
const RUNNERS: RunnerConfig[] = [
  { id: 0, xStartPct: 0, xEndPct: 14.3, centerPct: 7.15, delayMs: 0, durationMs: 650, jerseyColor: '#8CE032', trimColor: '#1B4436' },
  { id: 1, xStartPct: 14.3, xEndPct: 28.6, centerPct: 21.45, delayMs: 55, durationMs: 610, jerseyColor: '#F5EBD6', trimColor: '#1B4436' },
  { id: 2, xStartPct: 28.6, xEndPct: 42.9, centerPct: 35.75, delayMs: 20, durationMs: 680, jerseyColor: '#DDAD8A', trimColor: '#142820' },
  { id: 3, xStartPct: 42.9, xEndPct: 57.2, centerPct: 50.05, delayMs: 75, durationMs: 620, jerseyColor: '#8CE032', trimColor: '#0B1913' },
  { id: 4, xStartPct: 57.2, xEndPct: 71.5, centerPct: 64.35, delayMs: 15, durationMs: 660, jerseyColor: '#F9E4C5', trimColor: '#1B4436' },
  { id: 5, xStartPct: 71.5, xEndPct: 85.8, centerPct: 78.65, delayMs: 60, durationMs: 600, jerseyColor: '#88A33B', trimColor: '#F6F4EB' },
  { id: 6, xStartPct: 85.8, xEndPct: 100, centerPct: 92.9, delayMs: 35, durationMs: 670, jerseyColor: '#DDAD8A', trimColor: '#0B1913' },
];

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const PixelAthleteSprite: React.FC<{ jerseyColor: string; trimColor: string; goingDark: boolean }> = ({
  jerseyColor,
  trimColor,
  goingDark,
}) => {
  const skin = '#F4C7A1';
  const outline = goingDark ? '#07110C' : '#142820';
  const shorts = goingDark ? '#F5EBD6' : '#1B4436';
  const shoes = goingDark ? '#8CE032' : '#DDAD8A';

  return (
    <div className="relative w-9 h-12 pixel-runner-sprite">
      {/* Frame A: Left leg forward, right leg back */}
      <svg
        viewBox="0 0 12 16"
        className="absolute inset-0 w-full h-full pixel-runner-frame-a"
        shapeRendering="crispEdges"
      >
        {/* Head & Hair */}
        <rect x="4" y="0" width="4" height="1" fill={outline} />
        <rect x="4" y="1" width="4" height="3" fill={skin} />
        <rect x="4" y="1" width="3" height="1" fill={outline} />
        {/* Neck & Jersey Torso */}
        <rect x="3" y="4" width="6" height="5" fill={jerseyColor} />
        <rect x="5" y="4" width="2" height="2" fill={trimColor} />
        {/* Arms Frame A */}
        <rect x="1" y="4" width="2" height="3" fill={skin} />
        <rect x="9" y="5" width="2" height="3" fill={skin} />
        {/* Shorts */}
        <rect x="3" y="9" width="6" height="2" fill={shorts} />
        {/* Left Leg Forward */}
        <rect x="2" y="11" width="2" height="3" fill={skin} />
        <rect x="1" y="14" width="3" height="2" fill={shoes} />
        {/* Right Leg Back */}
        <rect x="8" y="11" width="2" height="2" fill={skin} />
        <rect x="8" y="13" width="3" height="2" fill={shoes} />
      </svg>

      {/* Frame B: Right leg forward, left leg back */}
      <svg
        viewBox="0 0 12 16"
        className="absolute inset-0 w-full h-full pixel-runner-frame-b"
        shapeRendering="crispEdges"
      >
        {/* Head & Hair */}
        <rect x="4" y="1" width="4" height="1" fill={outline} />
        <rect x="4" y="2" width="4" height="3" fill={skin} />
        <rect x="5" y="2" width="3" height="1" fill={outline} />
        {/* Jersey Torso */}
        <rect x="3" y="5" width="6" height="5" fill={jerseyColor} />
        <rect x="5" y="5" width="2" height="2" fill={trimColor} />
        {/* Arms Frame B (swapped) */}
        <rect x="1" y="6" width="2" height="3" fill={skin} />
        <rect x="9" y="4" width="2" height="3" fill={skin} />
        {/* Shorts */}
        <rect x="3" y="10" width="6" height="2" fill={shorts} />
        {/* Left Leg Back */}
        <rect x="3" y="12" width="2" height="2" fill={skin} />
        <rect x="2" y="14" width="3" height="2" fill={shoes} />
        {/* Right Leg Forward */}
        <rect x="7" y="12" width="2" height="3" fill={skin} />
        <rect x="7" y="14" width="3" height="2" fill={shoes} />
      </svg>
    </div>
  );
};

export const PixelThemeTransition: React.FC = () => {
  const { themeTransition, commitThemeTransitionTarget, finishThemeTransition } = useTurf();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const runnerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const puffLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!themeTransition) return;

    const targetTheme = themeTransition.targetTheme;
    const goingDark = targetTheme === 'dark';
    const puffColors = goingDark
      ? ['#A7F3D0', '#F5EBD6', '#8CE032'] // light mint / cream puffs when switching to Dark Mode
      : ['#1B4436', '#334155', '#0F172A']; // dark slate / charcoal puffs when switching to Light Mode

    let rafId = 0;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let committedUnderlyingTheme = false;
    const startTime = performance.now();
    const maxFinishMs = Math.max(...RUNNERS.map((r) => r.delayMs + r.durationMs));
    const lastPuffAt = new Array<number>(RUNNERS.length).fill(-999);
    const footSide = new Array<number>(RUNNERS.length).fill(1);

    const spawnPuff = (runnerIdx: number, xPct: number, feetYPercent: number) => {
      const container = puffLayerRef.current;
      if (!container) return;
      if (feetYPercent <= 1 || feetYPercent >= 99) return;

      const puff = document.createElement('span');
      const sizePx = 6 + ((runnerIdx + Math.round(feetYPercent)) % 3); // 6px to 8px crisp square
      const offsetPx = footSide[runnerIdx] * 8;
      footSide[runnerIdx] *= -1;

      puff.className = 'pixel-smoke-puff';
      puff.style.width = `${sizePx}px`;
      puff.style.height = `${sizePx}px`;
      puff.style.left = `calc(${xPct}% + ${offsetPx}px - ${sizePx / 2}px)`;
      puff.style.top = `${feetYPercent}%`;
      puff.style.backgroundColor = puffColors[(runnerIdx + (footSide[runnerIdx] > 0 ? 0 : 1)) % puffColors.length];

      container.appendChild(puff);
      window.setTimeout(() => {
        puff.remove();
      }, 450);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const overlay = overlayRef.current;
      if (!overlay) return;

      const polygonPoints: string[] = [];
      const viewportH = window.innerHeight || 800;

      for (let i = 0; i < RUNNERS.length; i++) {
        const r = RUNNERS[i];
        const rawProgress = Math.min(1, Math.max(0, (elapsed - r.delayMs) / r.durationMs));
        const eased = easeInOutCubic(rawProgress);

        // Runner climbs from bottom (108%) to above top (-12%)
        const feetYPct = 108 - eased * 120;
        const clampedClipPct = Math.min(100, Math.max(0, feetYPct));

        polygonPoints.push(`${r.xStartPct}% ${clampedClipPct.toFixed(3)}%`);
        polygonPoints.push(`${r.xEndPct}% ${clampedClipPct.toFixed(3)}%`);

        const runnerEl = runnerRefs.current[i];
        if (runnerEl) {
          const feetPx = (feetYPct / 100) * viewportH;
          runnerEl.style.transform = `translate3d(-50%, ${feetPx - 46}px, 0)`;
        }

        if (rawProgress > 0.02 && rawProgress < 0.96 && elapsed - lastPuffAt[i] >= 65) {
          lastPuffAt[i] = elapsed;
          spawnPuff(i, r.centerPct, feetYPct);
        }
      }

      // Single tear-free polygon spanning bottom half up to each runner's feet
      polygonPoints.push('100% 100%', '0% 100%');
      overlay.style.clipPath = `polygon(${polygonPoints.join(', ')})`;

      // Once all lanes have clipped cleanly to 0% top edge, swap the real DOM theme underneath
      if (!committedUnderlyingTheme && elapsed >= maxFinishMs) {
        committedUnderlyingTheme = true;
        commitThemeTransitionTarget(targetTheme);
        settleTimer = setTimeout(() => {
          finishThemeTransition();
        }, 36);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [themeTransition, commitThemeTransitionTarget, finishThemeTransition]);

  if (!themeTransition) return null;

  const goingDark = themeTransition.targetTheme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none"
    >
      {/* Single tear-free incoming theme curtain driven by one dynamic polygon clip-path */}
      <div
        ref={overlayRef}
        style={{
          transform: 'translateZ(0)',
          willChange: 'clip-path',
          clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
          backgroundColor: goingDark ? '#0B1913' : '#F6F4EB',
        }}
        className="absolute inset-0"
      >
        {/* Subtle crisp pitch line texture in incoming theme */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: goingDark
              ? 'linear-gradient(to right, rgba(249,228,197,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(249,228,197,0.35) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(27,68,54,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(27,68,54,0.3) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* 8-bit square smoke puffs layer */}
      <div ref={puffLayerRef} className="absolute inset-0 pointer-events-none" />

      {/* Parallel 8-bit pixel athletes */}
      {RUNNERS.map((runner, idx) => (
        <div
          key={runner.id}
          ref={(el) => {
            runnerRefs.current[idx] = el;
          }}
          style={{
            left: `${runner.centerPct}%`,
            top: 0,
            transform: 'translate3d(-50%, 120vh, 0)',
            willChange: 'transform',
          }}
          className="absolute"
        >
          <PixelAthleteSprite
            jerseyColor={runner.jerseyColor}
            trimColor={runner.trimColor}
            goingDark={goingDark}
          />
        </div>
      ))}
    </div>
  );
};
