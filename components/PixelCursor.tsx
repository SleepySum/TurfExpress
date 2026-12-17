'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';

type PoseRow = string;

const PALETTE: Record<string, string> = {
  R: '#ef4444', // Red jersey main body
  D: '#b91c1c', // Darker red shading / side pixels
  W: '#ffffff', // Crisp white collar / stripe trim & cleats
  S: '#f4c7a1', // Skin
  H: '#111827', // Hair / dark trim
  K: '#1e293b', // Shorts
  G: '#8ce032', // Turf lime accent
};

// 14x16 Idle Frame A (relaxed athletic stance)
const IDLE_A: PoseRow[] = [
  '....HHHH......',
  '...HHHHHH.....',
  '...HSSSS......',
  '...HSSSS......',
  '....WW........',
  '..DRRRRWD.....',
  '.SSRRRRWDS....',
  '.SSRRRRWDS....',
  '...DRRRRD.....',
  '...KKKKKK.....',
  '...KK..KK.....',
  '...SS..SS.....',
  '...SS..SS.....',
  '..WWG..WWG....',
];

// 14x16 Idle Frame B (breathing + subtle foot tap)
const IDLE_B: PoseRow[] = [
  '..............',
  '....HHHH......',
  '...HHHHHH.....',
  '...HSSSS......',
  '....WW........',
  '..DRRRRWD.....',
  '.SSRRRRWDS....',
  '.SSRRRRWDS....',
  '...DRRRRD.....',
  '...KKKKKK.....',
  '...KK..KK.....',
  '...SS...SS....',
  '...SS...WWG...',
  '..WWG.........',
];

// 14x16 Running Frame A (left leg forward, right leg back, arms pumping)
const RUN_A: PoseRow[] = [
  '.....HHHH.....',
  '....HHHHHH....',
  '....HSSSS.....',
  '....HSSSS.....',
  '.....WW.......',
  '..SDRRRRWD....',
  '.SS.RRRRWDSS..',
  '....RRRRRD....',
  '....KKKKKK....',
  '..KKK....KK...',
  '.SS........SS.',
  '.WWG.......WWG',
  '..............',
  '..............',
];

// 14x16 Running Frame B (right leg forward, left leg back, opposite arms)
const RUN_B: PoseRow[] = [
  '..............',
  '.....HHHH.....',
  '....HHHHHH....',
  '....HSSSS.....',
  '.....WW.......',
  '...DRRRRWDSS..',
  '..SSRRRRWD....',
  '....RRRRRD....',
  '....KKKKKK....',
  '...KK...KKK...',
  '..SS......SS..',
  '..WWG......WWG',
  '..............',
  '..............',
];

// 14x16 Hover / Action Pose (kicking / celebratory strike stance)
const HOVER_ACTION: PoseRow[] = [
  '....HHHH......',
  '...HHHHHH.....',
  '...HSSSS......',
  '....WW........',
  '.SSRRRRRWD.SS.',
  '.S.RRRRRWDSS..',
  '...DRRRRWD....',
  '....KKKKKK....',
  '...KK...KKK...',
  '..SS......SSS.',
  '..SS.......WWG',
  '..WWG.........',
  '..............',
  '..............',
];

// 14x16 Click / Active Pose (low turf slide-tackle)
const SLIDE_TACKLE: PoseRow[] = [
  '..............',
  '..............',
  '..............',
  '....HHHH......',
  '...HHHHHH.....',
  '...HSSSS......',
  '....WW........',
  '.SSRRRRWWDDD..',
  '..SRRRRRWWKKK.',
  '....KKKKKKSSWW',
  '...KK.SS..WWG.',
  '..WWG.........',
  '..............',
  '..............',
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label, .interactive';

function subscribeCursorEligibility(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  fineHover.addEventListener('change', callback);
  reducedMotion.addEventListener('change', callback);
  return () => {
    fineHover.removeEventListener('change', callback);
    reducedMotion.removeEventListener('change', callback);
  };
}

function getCursorEligibilitySnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return fineHover && !reducedMotion;
}

export const PixelCursor: React.FC = () => {
  const isEnabled = useSyncExternalStore(
    subscribeCursorEligibility,
    getCursorEligibilitySnapshot,
    () => false
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const PIXEL = 2;
    const SPRITE_W = 14;
    const LERP = 0.4;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resizeCanvas();

    let visible = false;
    let targetX = viewW / 2;
    let targetY = viewH / 2;
    let curX = targetX;
    let curY = targetY;
    let facing: 1 | -1 = 1;
    let isHovering = false;
    let isMouseDown = false;
    let clickBurstUntil = 0;

    let runFrameIndex: 0 | 1 = 0;
    let lastFrameSwapAt = performance.now();
    let lastDustAt = 0;

    const particles: Particle[] = [];

    const spawnDust = (x: number, y: number, dir: number) => {
      const dustColors = ['#d6d3d1', '#f5ebd6', '#8ce032', '#94a3b8'];
      const count = 2;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.round(x + (Math.random() - 0.5) * 6),
          y: Math.round(y + (Math.random() - 0.5) * 4),
          vx: -dir * (0.4 + Math.random() * 0.9),
          vy: -0.3 - Math.random() * 0.5,
          size: Math.random() > 0.4 ? 4 : 3,
          color: dustColors[(Math.floor(Math.random() * dustColors.length)) % dustColors.length],
          life: 0,
          maxLife: 18 + Math.floor(Math.random() * 10),
        });
      }
    };

    const spawnClickSparks = (x: number, y: number) => {
      const sparkColors = ['#ef4444', '#ffffff', '#8ce032', '#facc15', '#b91c1c'];
      const angles = [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6];
      for (let i = 0; i < angles.length; i++) {
        const angle = angles[i] + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 1.8;
        particles.push({
          x: Math.round(x),
          y: Math.round(y),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: i % 2 === 0 ? 4 : 3,
          color: sparkColors[i % sparkColors.length],
          life: 0,
          maxLife: 16 + Math.floor(Math.random() * 8),
        });
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!visible) {
        curX = e.clientX;
        curY = e.clientY;
        visible = true;
      }
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      isHovering = Boolean(target && target.closest(INTERACTIVE_SELECTOR));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      isMouseDown = true;
      clickBurstUntil = performance.now() + 190;
      spawnClickSparks(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const onMouseLeave = () => {
      visible = false;
      isHovering = false;
      isMouseDown = false;
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });

    const drawSprite = (
      matrix: PoseRow[],
      originX: number,
      originY: number,
      dir: 1 | -1
    ) => {
      for (let row = 0; row < matrix.length; row++) {
        const line = matrix[row];
        for (let col = 0; col < line.length; col++) {
          const ch = line[col];
          const color = PALETTE[ch];
          if (!color) continue;
          const drawCol = dir === 1 ? col : SPRITE_W - 1 - col;
          ctx.fillStyle = color;
          ctx.fillRect(
            Math.round(originX + drawCol * PIXEL),
            Math.round(originY + row * PIXEL),
            PIXEL,
            PIXEL
          );
        }
      }
    };

    let rafId = 0;

    const render = (now: number) => {
      ctx.clearRect(0, 0, viewW, viewH);

      const dx = targetX - curX;
      const dy = targetY - curY;
      const dist = Math.hypot(dx, dy);

      curX += dx * LERP;
      curY += dy * LERP;

      if (Math.abs(dx) > 0.4) {
        facing = dx < 0 ? -1 : 1;
      }

      const isClicking = isMouseDown || now < clickBurstUntil;
      const isMoving = dist > 0.55;

      // Dynamic animation cadence based on pointer velocity
      const cadenceMs = isMoving
        ? Math.max(55, Math.min(180, 175 - dist * 3.5))
        : 420;

      if (now - lastFrameSwapAt >= cadenceMs) {
        runFrameIndex = runFrameIndex === 0 ? 1 : 0;
        lastFrameSwapAt = now;
      }

      // Emit trailing 8-bit square dust puffs when moving fast
      if (visible && dist > 3.2 && now - lastDustAt >= 36) {
        lastDustAt = now;
        spawnDust(curX + 10, curY + 26, facing);
      }

      // Update & draw particles (unrounded crisp squares)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.life += 1;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = Math.round(alpha * 4) / 4; // Stepped 8-bit fade
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      if (visible) {
        let activePose: PoseRow[];
        if (isClicking) {
          activePose = SLIDE_TACKLE;
        } else if (isHovering) {
          activePose = HOVER_ACTION;
        } else if (isMoving) {
          activePose = runFrameIndex === 0 ? RUN_A : RUN_B;
        } else {
          activePose = runFrameIndex === 0 ? IDLE_A : IDLE_B;
        }

        const spriteX = curX + 2;
        const spriteY = curY + 2;

        drawSprite(activePose, spriteX, spriteY, facing);

        // Hover indicator: tiny 8-bit pixel football / targeting star
        if (isHovering && !isClicking) {
          const pulse = Math.sin(now * 0.012) > 0 ? 1 : 0;
          const indX = Math.round(spriteX + (facing === 1 ? SPRITE_W * PIXEL + 2 : -8));
          const indY = Math.round(spriteY + 18 - pulse * 2);

          // Crisp 3x3 8-bit ball / star icon
          ctx.fillStyle = '#111827';
          ctx.fillRect(indX, indY, 6, 6);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(indX + 1, indY + 1, 4, 4);
          ctx.fillStyle = '#8ce032';
          ctx.fillRect(indX + 2, indY + 2, 2, 2);
        }

        // Exact pixel hotspot pip so small buttons are always easy to pinpoint
        ctx.fillStyle = '#111827';
        ctx.fillRect(Math.round(curX - 2), Math.round(curY - 2), 5, 5);
        ctx.fillStyle = isHovering ? '#8ce032' : '#ef4444';
        ctx.fillRect(Math.round(curX - 1), Math.round(curY - 1), 3, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(curX), Math.round(curY), 1, 1);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[10000]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
