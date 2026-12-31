import type {CSSProperties} from 'react';
import {Icon, type IconName} from '@/components/ui/icon';
import {TextReveal} from './text-reveal';
import {RoadmapMotion} from './roadmap-motion';
import styles from './connected-roadmap.module.css';

const steps: {title: string; copy: string; icon: IconName}[] = [
  {title: 'Describe the job', copy: 'Choose a service, explain what you need and add helpful photos.', icon: 'jobs'},
  {title: 'Compare your options', copy: 'Relevant professionals submit offers. Review the scope and choose who fits.', icon: 'offers'},
  {title: 'Make a plan', copy: 'After professional acceptance, agree a schedule and keep the conversation together.', icon: 'clock'},
  {title: 'Finish with feedback', copy: 'Confirm the completed work, then share an honest job-linked review.', icon: 'check'},
];
const segments = ['M125 32 C250 32 250 64 375 64', 'M375 64 C500 64 500 32 625 32', 'M625 32 C750 32 750 64 875 64'];
const route = 'M125 32 C250 32 250 64 375 64 C500 64 500 32 625 32 C750 32 750 64 875 64';

export function ConnectedRoadmap() {
  return <section id="how-it-works" className="journey-section" aria-labelledby="journey-title">
    <div className="site-wrap site-section">
      <div className="section-intro"><p className="site-kicker">FROM TO-DO TO DONE</p><TextReveal id="journey-title">One clear journey.<br/><em>Room for your choice.</em></TextReveal></div>
      <RoadmapMotion>
        <svg className={styles.route} viewBox="0 0 1000 140" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
          <path d={route} className={styles.track} vectorEffect="non-scaling-stroke"/>
          <path d={route} className={styles.fill} pathLength={1} data-roadmap-line/>
          {segments.map((segment,index)=><path key={segment} d={segment} className={styles.segment} data-segment={index+1} vectorEffect="non-scaling-stroke"/>)}
        </svg>
        <ol className={`journey-grid ${styles.steps}`} role="list">
          {steps.map((step,index)=><li className={styles.step} key={step.title} style={{'--step': index} as CSSProperties} data-roadmap-step>
            <span className={styles.node} aria-hidden="true" data-roadmap-node><Icon name={step.icon} size={25}/><span className={styles.number}>0{index+1}</span></span>
            <div className={styles.copy}><h3>{step.title}</h3><p>{step.copy}</p></div>
          </li>)}
        </ol>
      </RoadmapMotion>
    </div>
  </section>;
}
