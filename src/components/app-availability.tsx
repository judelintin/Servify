import {TextReveal} from '@/features/marketing/text-reveal';
import {appAvailability} from '@/lib/public-website';
import styles from './app-availability.module.css';
export function AppAvailability() {
  return <section id="app" className={`site-wrap availability ${styles.panel}`} aria-labelledby="app-title"><div><p className="site-kicker">YOUR NEXT CHAPTER, ON MOBILE</p><TextReveal id="app-title">Good help.<br/>Right in your <em>pocket.</em></TextReveal><p>From everyday fixes to work worth showing.<br/>Meet the mobile home for getting things done.</p></div><div className="availability-details"><p className="availability-status"><span/>Coming soon</p><p>Starting in Ibadan. Servify will be available for iOS and Android.</p><div className="store-status">{appAvailability.ios ? <a href={appAvailability.ios}>App Store</a> : <span>iOS <small>Coming soon</small></span>}{appAvailability.android ? <a href={appAvailability.android}>Google Play</a> : <span>Android <small>Coming soon</small></span>}</div></div></section>;
}
