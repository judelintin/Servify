"use client";
import "@/features/marketing/marketing.css";
import "@/features/marketing/app-site.css";
import "@/features/marketing/refinements.css";
import "@/features/marketing/review-polish.css";
import "@/features/marketing/text-reveal.css";
import {MarketingMotion} from "@/features/marketing/marketing-motion";
import {MarketingFooter} from "@/features/marketing/marketing-footer";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useRef,useState,type ReactNode} from "react";
import {Brand} from "@/components/brand";
import {Icon} from "@/components/ui/icon";
import {ButtonLink} from "@/components/ui/primitives";
import {publicNavigation} from "@/lib/public-website";
export function SectionContainer({children,className=""}:{children:ReactNode;className?:string}){return <div className={'container '+className}>{children}</div>;}
export function PublicHeader(){const pathname=usePathname(),[open,setOpen]=useState(false),toggle=useRef<HTMLButtonElement>(null);return <header className="home-header home-wrap" onKeyDown={e=>{if(e.key==="Escape"&&open){setOpen(false);toggle.current?.focus();}}}><Brand/><nav aria-label="Public navigation" className="home-desktop-nav">{publicNavigation.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?'page':undefined}>{link.label}</Link>)}</nav><div className="home-header-actions"><ButtonLink href="/#app">The app</ButtonLink><button ref={toggle} type="button" className="icon-button home-menu" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="home-mobile-menu" onClick={()=>setOpen(!open)}><Icon name={open?"close":"menu"}/></button></div>{open&&<nav className="home-mobile-menu" id="home-mobile-menu" aria-label="Public mobile navigation">{publicNavigation.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?'page':undefined} onClick={()=>setOpen(false)}>{link.label}</Link>)}</nav>}</header>;}
export function PublicFooter(){return <MarketingFooter/>;}
export function PublicShell({children}:{children:ReactNode}){return <div className="public-shell marketing-shell"><PublicHeader/><main id="main-content" tabIndex={-1}><MarketingMotion>{children}</MarketingMotion></main><PublicFooter/></div>;}
