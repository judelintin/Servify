"use client";
import "@/features/marketing/marketing.css";
import "@/features/marketing/app-site.css";
import "@/features/marketing/refinements.css";
import "@/features/marketing/review-polish.css";
import "@/features/marketing/text-reveal.css";
import {MarketingMotion} from "@/features/marketing/marketing-motion";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useRef,useState,type ReactNode} from "react";
import {Brand} from "@/components/brand";
import {Icon} from "@/components/ui/icon";
import {ButtonLink} from "@/components/ui/primitives";
import {publicNavigation} from "@/lib/public-website";
export function SectionContainer({children,className=""}:{children:ReactNode;className?:string}){return <div className={'container '+className}>{children}</div>;}
export function PublicHeader(){const pathname=usePathname(),[open,setOpen]=useState(false),toggle=useRef<HTMLButtonElement>(null);return <header className="home-header home-wrap" onKeyDown={e=>{if(e.key==="Escape"&&open){setOpen(false);toggle.current?.focus();}}}><Brand/><nav aria-label="Public navigation" className="home-desktop-nav">{publicNavigation.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?'page':undefined}>{link.label}</Link>)}</nav><div className="home-header-actions"><ButtonLink href="/#app">The app</ButtonLink><button ref={toggle} type="button" className="icon-button home-menu" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="home-mobile-menu" onClick={()=>setOpen(!open)}><Icon name={open?"close":"menu"}/></button></div>{open&&<nav className="home-mobile-menu" id="home-mobile-menu" aria-label="Public mobile navigation">{publicNavigation.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?'page':undefined} onClick={()=>setOpen(false)}>{link.label}</Link>)}</nav>}</header>;}
export function PublicFooter(){return <footer className="home-footer home-wrap"><div className="home-footer-grid"><div><Brand/><p>Find the right person.<br/>Get it done.</p><span className="home-small">Local skills. Starting with Ibadan.</span></div><nav aria-label="Explore Servify"><h2>SERVIFY</h2>{publicNavigation.map(link=><Link href={link.href} key={link.href}>{link.label}</Link>)}</nav><nav aria-label="Servify on mobile"><h2>THE MOBILE APP</h2><Link href="/#app">App availability</Link><Link href="/#how-it-works">How it works</Link><Link href="/#professionals">For Professionals</Link><Link href="/#questions">Questions & answers</Link></nav></div><div className="home-footer-bottom"><span>© 2026 Servify · Find the right person. Get it done.</span><span>Editorial photography: <a href="https://www.pexels.com/photo/an-electrician-repairing-a-fuse-box-8005368/">E. Ikwuegbu</a>, <a href="https://www.pexels.com/photo/black-woman-wiping-table-with-napkin-in-morning-5331102/">Monstera</a> & <a href="https://www.pexels.com/photo/carpenter-working-with-planks-16850260/">Safari Consoler</a> / Pexels</span></div><p className="home-small">Customer and Professional accounts and marketplace activity are available through the mobile app. Controlled testing is underway; public download links will follow when available.</p></footer>;}
export function PublicShell({children}:{children:ReactNode}){return <div className="public-shell marketing-shell"><PublicHeader/><main id="main-content" tabIndex={-1}><MarketingMotion>{children}</MarketingMotion></main><PublicFooter/></div>;}
