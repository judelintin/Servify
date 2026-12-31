'use client';

import {useEffect, useRef, type ReactNode} from 'react';
import styles from './connected-roadmap.module.css';

/** One decorative sequence; the complete readable journey is the default fallback. */
export function RoadmapMotion({children}: {children: ReactNode}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    function finish() {
      started = true;
      observer?.disconnect();
      clearTimeout(timer);
      element!.setAttribute('data-roadmap-state', 'complete');
    }
    function configure() {
      if (motion.matches || started) {finish(); return;}
      element!.setAttribute('data-roadmap-state', 'waiting');
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        started = true;
        observer?.disconnect();
        element!.setAttribute('data-roadmap-state', 'playing');
        timer = setTimeout(finish, 2400);
      }, {threshold: .15, rootMargin: '0px 0px -8% 0px'});
      observer.observe(element!);
    }
    function resize() {if (started) finish();}
    function visibility() {if (document.hidden && started) finish();}
    configure();
    motion.addEventListener('change', configure);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer?.disconnect(); clearTimeout(timer);
      motion.removeEventListener('change', configure);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', visibility);
      element.removeAttribute('data-roadmap-state');
    };
  }, []);
  return <div ref={root} className={styles.roadmap} data-roadmap>{children}</div>;
}
