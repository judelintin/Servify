import {HeroToolPattern} from '@/features/marketing/hero-tool-pattern';
import {TextReveal} from '@/features/marketing/text-reveal';
import type {Metadata} from 'next';
import {PublicShell} from '@/components/shells/public-shell';
import {ButtonLink} from '@/components/ui/primitives';
import {Icon} from '@/components/ui/icon';
import {AppAvailability} from '@/components/app-availability';
import {AppShowcase} from '@/features/marketing/app-showcase';
import {BrandStatement} from '@/features/marketing/brand-statement';
import {ToolShowcase} from '@/features/marketing/tool-showcase';
import {ProfessionalShowcase} from '@/features/marketing/professional-showcase';
import {ServiceGallery} from '@/features/marketing/service-gallery';
import {ConnectedRoadmap} from '@/features/marketing/connected-roadmap';

export const metadata: Metadata = {title: {absolute: 'Servify — Find the right person. Get it done.'}, description: 'Local skills. Clearer choices. Meet Servify, the Ibadan-first mobile app for customers and service professionals.'};
const faqs = [
  ['Can I download Servify now?', 'The Servify app is coming soon. App Store and Google Play links will be available here when it launches.'],
  ['Where is Servify starting?', 'We’re starting in Ibadan, with service areas and categories to be announced as we launch.'],
  ['How do professionals get involved?', 'Professionals can introduce their services, showcase their work and respond to relevant requests through the app. More information will be shared before launch.'],
  ['How will reviews help me choose?', 'Reviews come from customers after completed jobs. Use feedback, work samples and clear conversations to help make your choice.'],
  ['Does Servify handle payments?', 'Servify does not currently process payments or provide escrow.'],
];
export default function HomePage() {
  return <PublicShell><div className="app-site">
    <section className="site-hero centered-hero" aria-labelledby="home-title"><HeroToolPattern/><div className="site-wrap site-hero-copy"><p className="launch-pill"><span/>IBADAN FIRST. BUILT AROUND PEOPLE.</p><TextReveal as="h1" variant="hero" id="home-title"><span>Find the right person.</span><em>Get it done.</em></TextReveal><p className="site-lead">Everyday jobs. Local know-how. A clearer way to find help and put your skills to work.</p><div className="site-actions"><ButtonLink href="/#app">Meet the Servify app</ButtonLink></div><p className="site-note hero-note">For Customers &amp; Professionals · Starting in Ibadan</p></div></section>
    <BrandStatement/>
    <ToolShowcase/>
    <AppShowcase/>
    <ConnectedRoadmap/>
    <ServiceGallery/>
    <ProfessionalShowcase/>
    <section className="site-wrap site-section trust-section" aria-labelledby="trust-title"><div className="section-intro"><p className="site-kicker">CONFIDENCE THROUGH CONTEXT</p><TextReveal id="trust-title">Choose with<br/><em>your eyes open.</em></TextReveal></div><div className="trust-grid"><article><Icon name="user"/><h3>People, with context.</h3><p>Professional introductions and work samples help you understand the person behind an offer.</p></article><article><Icon name="messages"/><h3>Details stay together.</h3><p>Private, job-specific conversations keep plans and decisions connected to the work.</p></article><article><Icon name="shield"/><h3>Honest feedback.</h3><p>Feedback from completed jobs helps you learn from other customers’ experiences.</p></article></div></section>
    <section id="questions" className="site-wrap site-section site-faq" aria-labelledby="faq-title"><div><p className="site-kicker">A LITTLE MORE CLARITY</p><TextReveal id="faq-title">Good questions.<br/><em>Straight answers.</em></TextReveal><ButtonLink href="/contact" variant="secondary">Contact information</ButtonLink></div><div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
    <AppAvailability/>
  </div></PublicShell>;
}
