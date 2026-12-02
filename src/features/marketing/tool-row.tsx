'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import {Icon} from '@/components/ui/icon';
import styles from './tool-showcase.module.css';

export function ToolRow({children}: {children: ReactNode}) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ready: false, canScroll: false});

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const update = () => {
      const canScroll = element.scrollLeft + element.clientWidth < element.scrollWidth - 2;
      setEdge(previous => previous.ready && previous.canScroll === canScroll ? previous : {ready: true, canScroll});
    };
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    resize?.observe(element);
    element.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    update();
    return () => {resize?.disconnect(); element.removeEventListener('scroll', update); window.removeEventListener('resize', update);};
  }, []);

  function next() {
    const element = row.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>('[data-tool-card]');
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    const distance = card ? card.offsetWidth + gap : element.clientWidth;
    element.scrollBy({left: distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }

  return <div className={styles.rowFrame}>
    <div ref={row} id="service-professions-row" className={styles.grid} role="region" aria-label="Service professions" tabIndex={0} data-tool-row>{children}</div>
    {edge.ready && <button type="button" className={styles.next} onClick={next} disabled={!edge.canScroll} aria-label="Scroll to more services" aria-controls="service-professions-row" title="More services" data-tool-next><Icon name="arrow" size={20}/></button>}
  </div>;
}
