'use client';

import {useEffect, useRef, type PointerEvent, type ReactNode} from 'react';
import styles from './tool-showcase.module.css';

/** Decorative enhancement: no drag, activation or keyboard interaction is required. */
export function ToolVisual({children}: {children: ReactNode}) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const enabled = useRef(false);

  function reset() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    root.current?.removeAttribute('data-active');
    root.current?.style.removeProperty('--tool-x');
    root.current?.style.removeProperty('--tool-y');
  }

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    function configure() {enabled.current = motion.matches; reset();}
    configure();
    motion.addEventListener('change', configure);
    window.addEventListener('blur', reset);
    return () => {motion.removeEventListener('change', configure); window.removeEventListener('blur', reset); reset();};
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!enabled.current || event.pointerType !== 'mouse') return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.style.setProperty('--tool-x', String(x));
      element.style.setProperty('--tool-y', String(y));
      element.setAttribute('data-active', '');
      frame.current = null;
    });
  }

  return <div ref={root} className={styles.visual} data-tool-visual onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
    <div className={styles.object} data-tool-object>{children}</div>
  </div>;
}
