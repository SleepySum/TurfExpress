'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface MagneticThemeToggleProps {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  maxPull?: number;
  size?: 'sm' | 'md';
  flashSignal?: number;
}

export const MagneticThemeToggle: React.FC<MagneticThemeToggleProps> = ({
  checked,
  onToggle,
  disabled = false,
  maxPull = 5,
  size = 'md',
  flashSignal = 0,
}) => {
  const outerThumbRef = useRef<HTMLSpanElement | null>(null);
  const innerThumbRef = useRef<HTMLSpanElement | null>(null);
  const currentOffsetRef = useRef({ x: 0, y: 0 });
  const targetOffsetRef = useRef({ x: 0, y: 0 });
  const rafIdRef = useRef<number | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isFlashing, setIsFlashing] = useState(false);

  const triggerFlash = useCallback(() => {
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setIsFlashing(false);
    // Re-trigger CSS keyframe cleanly on next tick
    flashTimerRef.current = setTimeout(() => {
      setIsFlashing(true);
      flashTimerRef.current = setTimeout(() => {
        setIsFlashing(false);
        flashTimerRef.current = null;
      }, 460);
    }, 10);
  }, []);

  useEffect(() => {
    if (flashSignal <= 0) return;
    const t = setTimeout(() => {
      triggerFlash();
    }, 0);
    return () => clearTimeout(t);
  }, [flashSignal, triggerFlash]);

  const stopRaf = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const stepMagneticLerp = useCallback(() => {
    const step = () => {
      const inner = innerThumbRef.current;
      if (!inner) {
        rafIdRef.current = null;
        return;
      }

      const cur = currentOffsetRef.current;
      const target = targetOffsetRef.current;

      cur.x += (target.x - cur.x) * 0.24;
      cur.y += (target.y - cur.y) * 0.24;

      const settled = Math.abs(target.x - cur.x) < 0.04 && Math.abs(target.y - cur.y) < 0.04;
      if (settled) {
        cur.x = target.x;
        cur.y = target.y;
        inner.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
        rafIdRef.current = null;
        return;
      }

      inner.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      rafIdRef.current = requestAnimationFrame(step);
    };

    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(step);
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRaf();
      if (flashTimerRef.current) {
        clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
    };
  }, [stopRaf]);

  const prefersReducedMotion = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || disabled || prefersReducedMotion()) return;
    const outer = outerThumbRef.current;
    if (!outer) return;

    const rect = outer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rawDx = e.clientX - centerX;
    const rawDy = e.clientY - centerY;

    // Gentle scaled pull clamped strictly within maxPull radius
    const scaledX = rawDx * 0.28;
    const scaledY = rawDy * 0.28;
    const mag = Math.hypot(scaledX, scaledY);

    if (mag > maxPull && mag > 0) {
      targetOffsetRef.current = {
        x: (scaledX / mag) * maxPull,
        y: (scaledY / mag) * maxPull,
      };
    } else {
      targetOffsetRef.current = { x: scaledX, y: scaledY };
    }

    stepMagneticLerp();
  };

  const handlePointerLeave = () => {
    targetOffsetRef.current = { x: 0, y: 0 };
    stepMagneticLerp();
  };

  const handleClick = () => {
    if (disabled) return;
    targetOffsetRef.current = { x: 0, y: 0 };
    stepMagneticLerp();
    triggerFlash();
    onToggle();
  };

  const isSmall = size === 'sm';
  const trackDimensions = isSmall ? 'w-14 h-8 p-1.5' : 'w-16 h-9 p-1.5';
  const thumbDimensions = isSmall ? 'w-5 h-5' : 'w-6 h-6';
  const slideTranslate = checked
    ? isSmall
      ? 'translate-x-6'
      : 'translate-x-7'
    : 'translate-x-0';
  const iconSize = isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Toggle color theme"
      disabled={disabled}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      title={checked ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`relative inline-flex items-center rounded-full overflow-hidden border transition-colors duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-cream dark:focus-visible:ring-offset-brunswick-950 disabled:opacity-65 disabled:cursor-wait ${trackDimensions} ${
        checked
          ? 'bg-brunswick-900 border-champagne/25'
          : 'bg-champagne/60 border-brunswick/20'
      } ${isFlashing ? 'theme-toggle-flash' : ''}`}
    >
      {/* Subtle background track icon hints */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 opacity-40">
        <Sun className="w-3 h-3 text-amber-600 dark:text-champagne/50" />
        <Moon className="w-3 h-3 text-brunswick/60 dark:text-champagne/60" />
      </span>

      {/* Outer Thumb Wrapper: Handles pure left/right Light/Dark slide transition */}
      <span
        ref={outerThumbRef}
        className={`relative z-10 inline-flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${thumbDimensions} ${slideTranslate}`}
      >
        {/* Inner Circle: Handles independent RAF magnetic cursor attraction */}
        <span
          ref={innerThumbRef}
          style={{ transform: 'translate3d(0px, 0px, 0)' }}
          className={`inline-flex items-center justify-center w-full h-full rounded-full shadow-md border ${
            checked
              ? 'bg-champagne text-brunswick border-white/60'
              : 'bg-brunswick text-champagne border-brunswick-800'
          }`}
        >
          {checked ? (
            <Moon className={`${iconSize} text-brunswick`} />
          ) : (
            <Sun className={`${iconSize} text-amber-300`} />
          )}
        </span>
      </span>
    </button>
  );
};
