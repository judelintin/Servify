import type {ReactNode} from 'react';
import styles from './hero-tool-pattern.module.css';

type Tool = 'wrench' | 'screwdriver' | 'hammer' | 'tape' | 'roller' | 'broom' | 'drill' | 'pliers' | 'pipeWrench';
const shapes: Record<Tool, ReactNode> = {
  wrench: <><path d="M39 7a15 15 0 0 0-9 22L9 50a6 6 0 0 0 8 8l21-21a15 15 0 0 0 20-19L47 29 35 17 46 6a15 15 0 0 0-7 1Z"/><circle cx="13" cy="54" r="2"/></>,
  screwdriver: <><path d="m36 24 13-13 5-2-2 5-13 13M34 22l7 7-4 4-7-7ZM30 27 12 45c-5 5 2 12 7 7l18-18M15 47l16-16M19 51l16-16"/></>,
  hammer: <><path d="m28 27-8 30 7 2 8-30M19 15l3-9 12 3-2 9M18 15l-4 1-3 11 9 3 3-7 12 4 7 7 12-2-8-10-12-5-2-3-10-3-3 4Z"/><path d="m24 34 6 2"/></>,
  tape: <><path d="M13 12c-5 4-6 12-6 22v9l32 3 8-9V23c0-11-23-18-34-11ZM39 46l16 4 2-8-12-3M12 43l1-9"/><circle cx="26" cy="27" r="11"/><path d="m48 42-1 4m5-3-1 4M55 42l4 1-2 9-4-1"/></>,
  roller: <><rect x="8" y="7" width="43" height="16" rx="3"/><path d="M12 10h35M51 15h5v14H30v10M27 39h6v19h-6zM30 23v4"/></>,
  broom: <><path d="M32 7a2 2 0 0 1 4 0v31h-4ZM29 38h10l7 18H20l9-18ZM27 44h14M27 48l-2 7m7-7-1 7m6-7 1 7m3-7 2 7"/></>,
  drill: <><path d="M9 14h29l7 5v14H18l-9-4ZM7 17H4v10h5M45 20h8v8h-8M53 24h8M19 33l-4 18h16l1-18M14 51h19v8H11v-8ZM32 34h7v7h-9M13 18v10m4-10v10m5-10v10"/></>,
  pliers: <><path d="m24 24-8-14 5-4 12 17 11-17 5 4-8 16-5 6 13 22c2 4-4 7-6 3L30 35 17 57c-2 4-8 1-6-3l13-23Z"/><circle cx="31" cy="28" r="4"/><path d="m20 13 7 10m16-10-7 10"/></>,
  pipeWrench: <><path d="m22 24 6 34h8l-5-34M20 8h20v7H29v9H18V13l2-5ZM29 20h12v9H30M17 16h9m-9 4h9m8 3h5M24 34h9m-8 4h9m-8 4h8"/><circle cx="31" cy="53" r="1.5"/></>,
};
const tools = [
  {kind: 'wrench', placement: 'wrench'},
  {kind: 'screwdriver', placement: 'screwdriverTop'},
  {kind: 'hammer', placement: 'hammer'},
  {kind: 'tape', placement: 'tape'},
  {kind: 'roller', placement: 'roller'},
  {kind: 'broom', placement: 'broom'},
  {kind: 'drill', placement: 'drill'},
  {kind: 'pliers', placement: 'pliers'},
  {kind: 'screwdriver', placement: 'screwdriverBottom'},
  {kind: 'pipeWrench', placement: 'pipeWrench'},
] as const;

/** Static decoration only: no browser code, focus targets or pointer interception. */
export function HeroToolPattern() {
  return <div className={styles.pattern} data-hero-tool-pattern="" aria-hidden="true">
    {tools.map(({kind, placement}) => <svg className={`${styles.tool} ${styles[placement]}`} data-hero-tool={kind} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" focusable="false" key={placement}>{shapes[kind]}</svg>)}
  </div>;
}
