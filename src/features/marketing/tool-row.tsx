'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import {Icon} from '@/components/ui/icon';
import styles from './tool-showcase.module.css';

export function ToolRow({children}: {children: ReactNode}) {
  const row = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    const element = row.current, container = frame.current;
    if (!element || !container) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false, hovering = false, touching = false, disposed = false;
    const stop = () => clearTimeout(timer);
    function schedule() {
      stop();
      if (disposed || paused || motion.matches || document.hidden || !visible || hovering || touching || container!.contains(document.activeElement)) return;
      timer = setTimeout(() => {
        const card = element!.querySelector<HTMLElement>('[data-tool-card]');
        const distance = card ? card.offsetWidth + (parseFloat(getComputedStyle(element!).columnGap) || 0) : element!.clientWidth;
        const end = element!.scrollLeft + element!.clientWidth >= element!.scrollWidth - 2;
        element!.scrollTo({left: end ? 0 : element!.scrollLeft + distance, behavior: 'smooth'});
        schedule();
      }, 3500);
    }
    const enter = (event: PointerEvent) => {if (event.pointerType === 'mouse') {hovering = true; stop();}};
    const leave = () => {hovering = false; schedule();};
    const down = () => {touching = true; stop();};
    const up = () => {touching = false; schedule();};
    const focus = () => stop();
    const blur = () => {queueMicrotask(schedule);};
    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(entries => {visible = entries.some(entry => entry.isIntersecting); schedule();}, {threshold: .2});
    observer?.observe(element);
    if (!observer) {visible = true; schedule();}
    container.addEventListener('pointerenter', enter);
    container.addEventListener('pointerleave', leave);
    container.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    container.addEventListener('focusin', focus);
    container.addEventListener('focusout', blur);
    element.addEventListener('scroll', schedule, {passive: true});
    container.addEventListener('wheel', schedule, {passive: true});
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      disposed = true; stop(); observer?.disconnect();
      container.removeEventListener('pointerenter', enter); container.removeEventListener('pointerleave', leave);
      container.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      container.removeEventListener('focusin', focus); container.removeEventListener('focusout', blur);
      element.removeEventListener('scroll', schedule); container.removeEventListener('wheel', schedule);
      motion.removeEventListener('change', schedule); document.removeEventListener('visibilitychange', schedule);
    };
  }, [paused]);

  function next() {
    const element = row.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>('[data-tool-card]');
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    const distance = card ? card.offsetWidth + gap : element.clientWidth;
    element.scrollBy({left: distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }

  return <div ref={frame} className={styles.rowFrame}>
    <div ref={row} id="service-professions-row" className={styles.grid} role="region" aria-label="Service professions" tabIndex={0} data-tool-row>{children}</div>
    {edge.ready && <button type="button" className={styles.playback} onClick={() => setPaused(value => !value)} aria-label={paused ? "Play service carousel" : "Pause service carousel"} aria-pressed={paused} aria-controls="service-professions-row" title={paused ? "Play carousel" : "Pause carousel"} data-tool-playback><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{paused ? <path d="M4 2 14 8 4 14Z"/> : <path d="M3 2h3v12H3zm7 0h3v12h-3z"/>}</svg></button>}
    {edge.ready && <button type="button" className={styles.next} onClick={next} disabled={!edge.canScroll} aria-label="Scroll to more services" aria-controls="service-professions-row" title="More services" data-tool-next><Icon name="arrow" size={20}/></button>}
  </div>;
}
