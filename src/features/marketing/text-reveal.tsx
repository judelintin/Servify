'use client';

import {Children, cloneElement, isValidElement, useEffect, useRef, type HTMLAttributes, type ReactNode} from 'react';

type TextRevealProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: 'h1' | 'h2';
  variant?: 'hero' | 'section';
};

// Keep real text in the accessibility/selection tree. Decorative glyphs have no text nodes.
function words(children: ReactNode): ReactNode {
  return Children.map(children, child => {
    if (typeof child === 'string') return (child.match(/\s+|[^\s-]+-?|-/g) ?? []).map((word, index) => /\S/.test(word)
      ? <span className="reveal-word" key={index}><span className="reveal-source">{word}</span>{Array.from(word).map((glyph, i) => <span className="reveal-glyph" data-glyph={glyph} aria-hidden="true" key={i}/>)}</span>
      : word);
    if (isValidElement<{children?: ReactNode}>(child) && child.props.children !== undefined) {
      return cloneElement(child, {children: words(child.props.children)});
    }
    return child;
  });
}

/** Static editorial headings; progressively enhanced after fonts and viewport entry. */
export function TextReveal({as: Tag = 'h2', variant = 'section', children, ...props}: TextRevealProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const element = heading.current;
    if (!element || !('IntersectionObserver' in window) || !element.animate) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false, started = false;
    let observer: IntersectionObserver | undefined;
    let animations: Animation[] = [];
    function finish() {
      animations.forEach(animation => animation.cancel());
      animations = [];
      element!.removeAttribute('data-text-playing');
      element!.querySelectorAll<HTMLElement>('.reveal-glyph').forEach(glyph => glyph.style.removeProperty('left'));
      element!.setAttribute('data-text-revealed', '');
      observer?.disconnect();
    }
    function start() {
      if (disposed || started || motion.matches) return;
      started = true;
      observer?.disconnect();
      // Read native glyph positions before writes: original kerning, wrapping and line boxes stay intact.
      const positions: {glyph: HTMLElement; x: number}[] = [];
      for (const word of element!.querySelectorAll<HTMLElement>('.reveal-word')) {
        const source = word.querySelector('.reveal-source')?.firstChild;
        if (!source) continue;
        const box = word.getBoundingClientRect();
        let offset = 0;
        for (const glyph of word.querySelectorAll<HTMLElement>('.reveal-glyph')) {
          const range = document.createRange();
          range.setStart(source, offset);
          offset += glyph.dataset.glyph!.length;
          range.setEnd(source, offset);
          positions.push({glyph, x: range.getBoundingClientRect().left - box.left});
        }
      }
      if (!positions.length) return;
      try {
        positions.forEach(({glyph, x}) => {glyph.style.left = `${x}px`;});
        element!.setAttribute('data-text-playing', '');
        animations = positions.map(({glyph}, index) => glyph.animate([
          {opacity: 0, transform: variant === 'hero' ? 'translateY(40%)' : 'translateX(8px)'},
          {opacity: 1, transform: 'translate(0, 0)'},
        ], {
          duration: variant === 'hero' ? 800 : 650,
          delay: (variant === 'hero' ? 120 : 0) + index * (variant === 'hero' ? 520 : 400) / Math.max(1, positions.length - 1),
          easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'both',
        }));
        void Promise.all(animations.map(animation => animation.finished)).then(() => {if (!disposed) finish();}, () => {});
      } catch {finish();}
    }
    const preferenceChanged = () => {if (motion.matches) {started = true; finish();}};
    const resized = () => {if (started) finish();};
    const visibilityChanged = () => {if (document.hidden && started) finish();};
    motion.addEventListener('change', preferenceChanged);
    window.addEventListener('resize', resized, {passive: true});
    document.addEventListener('visibilitychange', visibilityChanged);
    if (motion.matches) {started = true; finish();}
    else void document.fonts.ready.then(() => {
      if (disposed || motion.matches || started) return;
      observer = new IntersectionObserver(entries => {if (entries.some(entry => entry.isIntersecting)) start();}, {threshold: .1, rootMargin: '0px 0px -8% 0px'});
      observer.observe(element);
    });
    return () => {
      disposed = true;
      finish();
      motion.removeEventListener('change', preferenceChanged);
      window.removeEventListener('resize', resized);
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [variant]);
  return <Tag {...props} ref={heading} data-text-reveal={variant}>{words(children)}</Tag>;
}
