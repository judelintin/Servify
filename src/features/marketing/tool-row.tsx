'use client';

import {useEffect, useRef, type ReactNode} from 'react';
import styles from './tool-showcase.module.css';

export function ToolRow({children}: {children: ReactNode}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, last = 0, position = element.scrollLeft, written = position;
    let visible = false, hovered = false, touching = false, disposed = false;
    function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
    function tick(time: number) {
      frame = 0;
      if (disposed) return;
      const cards = element!.querySelectorAll<HTMLElement>('[data-tool-card]');
      const first = cards[0], repeat = cards[cards.length / 2];
      const period = first && repeat ? repeat.getBoundingClientRect().left - first.getBoundingClientRect().left : 0;
      if (period > 0) {
        if (Math.abs(element!.scrollLeft - written) > 2) position = element!.scrollLeft;
        if (last) position += Math.min(time - last, 50) * .032;
        position = ((position % period) + period) % period;
        element!.scrollLeft = position;
        written = element!.scrollLeft;
      }
      last = time;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      stop();
      element!.toggleAttribute('data-loop-ready', !motion.matches);
      if (motion.matches || document.hidden || !visible || hovered || touching || element!.contains(document.activeElement)) return;
      position = written = element!.scrollLeft;
      frame = requestAnimationFrame(tick);
    }
    const enter = (event: PointerEvent) => {if (event.pointerType === 'mouse') {hovered = true; sync();}};
    const leave = () => {hovered = false; sync();};
    const down = () => {touching = true; sync();};
    const up = () => {touching = false; sync();};
    const blur = () => {queueMicrotask(() => {if (!disposed) sync();});};
    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(entries => {visible = entries.some(entry => entry.isIntersecting); sync();}, {threshold: .1});
    observer?.observe(element);
    if (!observer) visible = true;
    element.addEventListener('pointerenter', enter); element.addEventListener('pointerleave', leave);
    element.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    element.addEventListener('focusin', sync); element.addEventListener('focusout', blur);
    motion.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      disposed = true; stop(); observer?.disconnect(); element.removeAttribute('data-loop-ready');
      element.removeEventListener('pointerenter', enter); element.removeEventListener('pointerleave', leave);
      element.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      element.removeEventListener('focusin', sync); element.removeEventListener('focusout', blur);
      motion.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return <div className={styles.rowFrame}>
    <div ref={row} id="service-professions-row" className={styles.grid} role="region" aria-label="Service professions" tabIndex={0} data-tool-row>
      {children}<div className={styles.repeat} aria-hidden="true" inert>{children}</div>
    </div>
  </div>;
}
