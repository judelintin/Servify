'use client';

import Link from 'next/link';
import {useEffect, useRef, type PointerEvent} from 'react';
import {publicNavigation} from '@/lib/public-website';
import styles from './marketing-footer.module.css';

export function MarketingFooter() {
  const root = useRef<HTMLElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const pointerEnabled = useRef(false);

  function resetPointer() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    root.current?.style.removeProperty('--footer-x');
    root.current?.style.removeProperty('--footer-y');
  }

  useEffect(() => {
    const element = root.current, visual = wordmark.current;
    if (!element || !visual) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    function finish() {
      started = true; observer?.disconnect(); clearTimeout(timer);
      element!.setAttribute('data-footer-state', 'complete');
    }
    function configurePointer() {pointerEnabled.current = !motion.matches && pointer.matches; if (!pointerEnabled.current) resetPointer();}
    function configureMotion() {
      configurePointer();
      if (motion.matches || started) {finish(); return;}
      if (!('IntersectionObserver' in window)) return;
      element!.setAttribute('data-footer-state', 'waiting');
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        started = true; observer?.disconnect();
        element!.setAttribute('data-footer-state', 'playing');
        timer = setTimeout(finish, 1000);
      }, {threshold: .15});
      observer.observe(visual!);
    }
    function settle() {resetPointer(); if (started) finish();}
    function visibility() {if (document.hidden) settle();}
    configureMotion();
    motion.addEventListener('change', configureMotion);
    pointer.addEventListener('change', configurePointer);
    window.addEventListener('blur', settle);
    window.addEventListener('resize', settle);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer?.disconnect(); clearTimeout(timer); resetPointer();
      motion.removeEventListener('change', configureMotion);
      pointer.removeEventListener('change', configurePointer);
      window.removeEventListener('blur', settle);
      window.removeEventListener('resize', settle);
      document.removeEventListener('visibilitychange', visibility);
      element.removeAttribute('data-footer-state');
    };
  }, []);

  function follow(event: PointerEvent<HTMLElement>) {
    if (!pointerEnabled.current || event.pointerType !== 'mouse') return;
    const element = event.currentTarget, bounds = element.getBoundingClientRect();
    const x = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5)) * 24;
    const y = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5)) * 12;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.style.setProperty('--footer-x', `${x}px`); element.style.setProperty('--footer-y', `${y}px`); frame.current = null;
    });
  }

  return <footer ref={root} className={styles.footer} aria-label="Servify" data-marketing-footer onPointerMove={follow} onPointerLeave={resetPointer} onPointerCancel={resetPointer}>
    <div className={styles.panel}>
      <div className={styles.glow} aria-hidden="true" data-footer-glow/>
      <div className={styles.top}>
        <nav aria-label="Explore Servify" className={styles.primary}>{publicNavigation.map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>
        <div className={styles.message}><p>Find the right person.<br/>Get it done.</p><span><i aria-hidden="true"/>Starting with Ibadan</span></div>
      </div>
      <div ref={wordmark} className={styles.wordmarkWindow} aria-hidden="true"><div className={styles.wordmark} data-footer-wordmark><span className={styles.wordmarkText}>servify</span><span className={styles.dot}/></div></div>
      <p className={styles.copyright}>© 2026 Servify</p>
    </div>
  </footer>;
}
