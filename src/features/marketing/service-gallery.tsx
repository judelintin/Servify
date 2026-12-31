import Image from 'next/image';
import Link from 'next/link';
import {Icon} from '@/components/ui/icon';
import {customerCategories} from '@/features/customer/config';
import {TextReveal} from './text-reveal';
import styles from './service-gallery.module.css';

const photography: Record<(typeof customerCategories)[number]['slug'], {src: string; position: string}> = {
  plumbing: {src: '/images/marketing/portraits/plumbing-original.jpg', position: '65% 50%'},
  electrical: {src: '/images/marketing/portraits/electrician-original.jpg', position: '42% 38%'},
  cooling: {src: '/images/marketing/services/cooling.webp', position: '52% 40%'},
  generator: {src: '/images/marketing/services/generator.webp', position: '48% 52%'},
  cleaning: {src: '/images/marketing/portraits/cleaner-original.jpg', position: '48% 48%'},
  appliance: {src: '/images/marketing/services/appliance.webp', position: '58% 52%'},
};

export function ServiceGallery() {
  return <section id="services" className={`site-wrap site-section ${styles.gallery}`} aria-labelledby="services-title">
    <div className="section-intro split-intro"><div><p className="site-kicker">EVERYDAY NEEDS. LOCAL KNOW-HOW.</p><TextReveal id="services-title">There’s a skill<br/><em>for that.</em></TextReveal></div><p>Everyday problems. Skilled hands.</p></div>
    <div className={`service-grid ${styles.grid}`}>
      {customerCategories.map(category => <Link href="/#app" className={`marketing-service-tile ${styles.card}`} key={category.slug} data-service-card={category.slug}>
        <Image className={styles.photo} data-service-photo src={photography[category.slug].src} alt="" fill sizes="(max-width: 767px) 48vw, 33vw" style={{objectPosition: photography[category.slug].position}}/>
        <span className={styles.shade} aria-hidden="true"/>
        <span className={styles.top}><span className={styles.icon}><Image src={`/icons/services/${category.slug}.svg`} width={40} height={40} alt=""/></span><Icon name="arrow" size={20}/></span>
        <div className={styles.copy}><h3>{category.label}</h3><p>{category.description}</p></div>
      </Link>)}
    </div>
    <p className="site-note">Service imagery is illustrative.</p>
  </section>;
}
