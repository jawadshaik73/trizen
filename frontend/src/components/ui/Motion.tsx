import React, { useEffect, useRef, useState } from 'react';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQueryList = window.matchMedia(query);
    setMatches(mediaQueryList.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    if (typeof mediaQueryList.addEventListener === 'function') {
      mediaQueryList.addEventListener('change', handleChange);
      return () => mediaQueryList.removeEventListener('change', handleChange);
    }

    mediaQueryList.addListener(handleChange);
    return () => mediaQueryList.removeListener(handleChange);
  }, [query]);

  return matches;
}

function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

function useCoarsePointer(): boolean {
  return useMediaQuery('(pointer: coarse)');
}

export interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
  active?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  role?: string;
  tabIndex?: number;
  ariaPressed?: boolean;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  maxTiltDeg = 7,
  active = false,
  onClick,
  onMouseEnter,
  role,
  tabIndex,
  ariaPressed,
  onKeyDown,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  const prefersReducedMotion = usePrefersReducedMotion();
  const isCoarsePointer = useCoarsePointer();
  const tiltEnabled = !prefersReducedMotion && !isCoarsePointer;

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!tiltEnabled && cardRef.current) {
      cardRef.current.style.removeProperty('--tilt-rx');
      cardRef.current.style.removeProperty('--tilt-ry');
      cardRef.current.style.removeProperty('--tilt-tz');
      setIsHovering(false);
    }
  }, [tiltEnabled]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || event.pointerType === 'touch') return;
    setIsHovering(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || event.pointerType === 'touch') return;
    const { clientX, clientY } = event;

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      const el = cardRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const normalizedX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const normalizedY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      const clampedTilt = Math.max(0, Math.min(18, maxTiltDeg));

      const rotateX = Number((-normalizedY * clampedTilt).toFixed(2));
      const rotateY = Number((normalizedX * clampedTilt).toFixed(2));
      const translateZ = active ? 8 : 6;

      el.style.setProperty('--tilt-rx', `${rotateX}deg`);
      el.style.setProperty('--tilt-ry', `${rotateY}deg`);
      el.style.setProperty('--tilt-tz', `${translateZ}px`);
    });
  };

  const resetTilt = () => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setIsHovering(false);
    const el = cardRef.current;
    if (!el) return;
    el.style.removeProperty('--tilt-rx');
    el.style.removeProperty('--tilt-ry');
    el.style.removeProperty('--tilt-tz');
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (onKeyDown) {
      onKeyDown(event);
      return;
    }
    if (onClick && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onClick();
    }
  };

  const resolvedRole = role ?? (onClick ? 'button' : undefined);
  const resolvedTabIndex = tabIndex ?? (onClick ? 0 : undefined);
  const isInteractive = Boolean(onClick || onKeyDown || resolvedRole === 'button' || resolvedTabIndex !== undefined);

  const surfaceStateClasses = active
    ? 'border-spruce ring-2 ring-spruce/25 shadow-matte-active dark:border-spruce-mint dark:ring-spruce-mint/30 dark:shadow-matte-dark-active'
    : 'border-stoneborder-light shadow-matte-md hover:border-terracotta/60 hover:shadow-matte-lg dark:border-stoneborder-dark dark:shadow-matte-dark-md dark:hover:border-terracotta-coral/60 dark:hover:shadow-matte-dark-lg';

  const interactiveClasses = isInteractive
    ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spruce focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light dark:focus-visible:ring-spruce-mint dark:focus-visible:ring-offset-canvas-dark'
    : '';

  const restZ = active ? '4px' : '0px';

  const inlineStyle: React.CSSProperties = tiltEnabled
    ? {
        transform: `perspective(1000px) rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg)) translateZ(var(--tilt-tz, ${restZ}))`,
        transformStyle: 'preserve-3d',
        transition: isHovering
          ? 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : {
        transition: prefersReducedMotion
          ? 'none'
          : 'box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <div
      ref={cardRef}
      role={resolvedRole}
      tabIndex={resolvedTabIndex}
      aria-pressed={ariaPressed}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      onKeyDown={isInteractive ? handleKeyDown : onKeyDown}
      className={`tilt-3d-card relative rounded-2xl border bg-surface-light dark:bg-surface-dark ${surfaceStateClasses} ${interactiveClasses} ${className}`.trim()}
      style={inlineStyle}
    >
      {children}
    </div>
  );
};

export const PerspectiveStage: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={`${prefersReducedMotion ? '' : 'perspective-stage preserve-3d'} ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export const DepthReveal: React.FC<{
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}> = ({ children, delayMs = 0, className = '' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (prefersReducedMotion) return true;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  const [hasSettled, setHasSettled] = useState<boolean>(() => prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    if (isVisible) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setHasSettled(true);
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px 32px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion, isVisible]);

  const clampedDelay = Math.max(0, delayMs);

  useEffect(() => {
    if (!isVisible || hasSettled || prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      setHasSettled(true);
    }, clampedDelay + 620);
    return () => window.clearTimeout(timer);
  }, [isVisible, hasSettled, prefersReducedMotion, clampedDelay]);

  const style: React.CSSProperties = prefersReducedMotion
    ? {}
    : hasSettled
      ? {
          opacity: 1,
          transformStyle: 'preserve-3d',
        }
      : {
          opacity: isVisible ? 1 : 0,
          transform: isVisible
            ? 'perspective(900px) translate3d(0, 0, 0) rotateX(0deg)'
            : 'perspective(900px) translate3d(0, 18px, -22px) rotateX(5deg)',
          transformStyle: 'preserve-3d',
          transitionProperty: 'opacity, transform',
          transitionDuration: '520ms, 560ms',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transitionDelay: `${clampedDelay}ms`,
        };

  return (
    <div ref={containerRef} className={`depth-reveal ${className}`.trim()} style={style}>
      {children}
    </div>
  );
};

const FLOATING_DEPTH_Z: Record<'sm' | 'md' | 'lg', number> = {
  sm: 10,
  md: 20,
  lg: 32,
};

export const FloatingLayer3D: React.FC<{
  children: React.ReactNode;
  className?: string;
  depth?: 'sm' | 'md' | 'lg';
}> = ({ children, className = '', depth = 'md' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const zOffset = FLOATING_DEPTH_Z[depth];

  return (
    <div
      className={`floating-layer-3d transition-transform duration-200 ease-craft motion-reduce:transition-none motion-reduce:transform-none ${className}`.trim()}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transform: `translate3d(0, 0, ${zOffset}px)`,
              transformStyle: 'preserve-3d',
            }
      }
    >
      {children}
    </div>
  );
};
