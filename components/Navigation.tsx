'use client';
import {useEffect,useState} from 'react';

const navItems = ['Home','AI Lab','About','Skills','Projects','Journey','Contact'];
export function Logo({caption=false}:{caption?:boolean}) {
  return <a className="logo" href="#home" aria-label="Ram Prasad Remi home"><span className="logo-mark">R<span>P</span>R<span className="dot">.</span></span>{caption&&<span className="logo-caption">Developer portfolio</span>}</a>;
}
export default function Navigation() {
  const [theme,setTheme]=useState('dark'),[menu,setMenu]=useState(false),[active,setActive]=useState('home'),[progress,setProgress]=useState(0);
  useEffect(()=>{
    setTheme(document.documentElement.dataset.theme==='light'?'light':'dark');
    const scroll=()=>{let chosen='home';for(const label of navItems){const id=label.toLowerCase().replace(/\s+/g,'-');const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=145)chosen=id}setActive(chosen);const h=document.documentElement.scrollHeight-innerHeight;setProgress(h>0?scrollY/h*100:0)};
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false)};
    window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('keydown',escape);scroll();
    return()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('keydown',escape)};
  },[]);
  const toggle=()=>{const next=theme==='light'?'dark':'light';setTheme(next);document.documentElement.dataset.theme=next;try{localStorage.setItem('rpr-theme',next)}catch{}const meta=document.querySelector('meta[name=theme-color]');meta?.setAttribute('content',next==='light'?'#f6f7fb':'#080b14')};
  return <><a className="skip" href="#main">Skip to content</a><div className="progress" style={{width:progress+'%'}} aria-hidden="true"/><header className="header"><nav className="nav wrap" aria-label="Main navigation">
    <Logo caption/><div className={'nav-links'+(menu?' open':'')} id="nav-links">{navItems.map(label=>{const id=label.toLowerCase().replace(/\s+/g,'-');return <a key={id} href={'#'+id} className={active===id?'active':''} aria-current={active===id?'location':undefined} onClick={()=>setMenu(false)}>{label}</a>})}<a className="nav-resume-mobile" href="#resume" onClick={()=>setMenu(false)}>Resume</a></div>
    <div className="nav-actions"><button className="icon-button" aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'} title="Switch theme" onClick={toggle}>{theme==='dark'?'☀':'☾'}</button><a className="button small outline nav-resume" href="#resume">Resume</a><a className="button small primary career-access" href="/admin/career/" rel="nofollow" title="Private Career Agent workspace">Career Agent</a><button className="icon-button menu" aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu} aria-controls="nav-links" onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button></div>
  </nav></header></>;
}
