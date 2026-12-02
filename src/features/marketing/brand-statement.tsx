'use client';

import {useEffect, useRef, useState} from 'react';
import styles from './brand-statement.module.css';

/** A bounded editorial loop; one accessible copy, with static motion/JS fallbacks. */
export function BrandStatement() {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || !('IntersectionObserver' in window)) return;
    element.setAttribute('data-scroll-ready', '');
    const observer = new IntersectionObserver(entries => {
      element.toggleAttribute('data-scroll-visible', entries.some(entry => entry.isIntersecting));
    }, {threshold: .05});
    observer.observe(element);
    return () => {observer.disconnect(); element.removeAttribute('data-scroll-ready'); element.removeAttribute('data-scroll-visible');};
  }, []);
  return <div ref={root} className={styles.band} data-brand-statement="" data-paused={paused || undefined} onPointerUp={event => {if (event.pointerType === 'touch') setPaused(value => !value);}}>
    <div className={styles.window} data-brand-window=""><p className={styles.track} data-brand-track="">{[0, 1, 2, 3].map(copy => <span className={styles.group} data-brand-group="" aria-hidden={copy ? true : undefined} key={copy}><span>Local skills.</span>{' '}<span className={styles.accent}>Clear choices.</span>{' '}<span>Good work.</span></span>)}</p></div>
    <button className={styles.control} type="button" data-brand-pause="" aria-pressed={paused} onPointerUp={event => event.stopPropagation()} onClick={() => setPaused(value => !value)}>{paused ? 'Resume text animation' : 'Pause text animation'}</button>
  </div>;
}
