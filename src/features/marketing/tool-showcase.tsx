import Image from 'next/image';
import {TextReveal} from './text-reveal';
import {ToolVisual} from './tool-visual';
import {ToolRow} from './tool-row';
import styles from './tool-showcase.module.css';

const tools = [
  {name: 'Plumbing', image: 'wrench', copy: 'For the leaks, drips and fixes that need the right hands.', detail: 'Pipes · Taps · Repairs'},
  {name: 'Painting', image: 'paint-roller', copy: 'A fresh finish. A new feeling. Make room for a change.', detail: 'Walls · Finishes · Refreshes'},
  {name: 'Cleaning', image: 'cleaning-bottle', copy: 'Everyday care for the spaces where life happens.', detail: 'Homes · Spaces · Fresh starts'},
  {name: 'Electrical', image: 'screwdriver', copy: 'Practical help for the fittings that keep life running.', detail: 'Sockets · Lighting · Repairs'},
  {name: 'Carpentry', image: 'hammer', copy: 'Thoughtful fixes and finishing touches in wood.', detail: 'Doors · Fittings · Woodwork'},
  {name: 'AC Services', image: 'air-conditioner', copy: 'A little care to keep your space feeling comfortable.', detail: 'Cooling · Servicing · Care'},
];

export function ToolShowcase() {
  return <section className={`site-wrap site-section ${styles.section}`} aria-labelledby="tool-showcase-title" data-tool-showcase>
    <div className={`section-intro split-intro ${styles.intro}`}>
      <div><p className="site-kicker">LOCAL KNOW-HOW. EVERYDAY POSSIBILITIES.</p><TextReveal id="tool-showcase-title">Different skills.<br/><em>Everyday solutions.</em></TextReveal></div>
      <p>Big fixes or small fresh starts. There’s a skill for the things you need done.</p>
    </div>
    <ToolRow>
      {tools.map((tool, index) => <article className={styles.card} key={tool.name} data-tool-card>
        <div className={styles.cardTop}><span aria-hidden="true">0{index + 1}</span></div>
        <ToolVisual><Image src={`/images/marketing/tools/${tool.image}.webp`} alt="" width={768} height={768} sizes="160px"/></ToolVisual>
        <div className={styles.copy}><h3>{tool.name}</h3><p>{tool.copy}</p><span className={styles.detail}>{tool.detail}</span></div>
      </article>)}
    </ToolRow>
  </section>;
}
