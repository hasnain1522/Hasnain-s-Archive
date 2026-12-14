import { useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

const styles = `
.boot-screen .start-scan { display:none !important; }
.boot-screen .ready-message { position:relative !important; display:flex !important; flex-direction:column !important; align-items:center !important; gap:24px !important; height:auto !important; min-height:0 !important; }
.boot-screen .ready-message .system-status, .boot-screen .ready-message .boot-identity, .boot-screen .ready-message .enter-button { position:static !important; inset:auto !important; transform:none !important; margin:0 !important; }
.boot-screen .ready-message .boot-identity { display:flex !important; justify-content:center; width:100%; }
.boot-screen .ready-message .enter-button { max-width:100%; box-sizing:border-box; }
.boot-screen .boot-subtitle { margin-top:16px; }
.boot-screen .welcome-banner { animation-delay:2s !important; }

.boot-screen .welcome-banner, .boot-screen .boot-title, .boot-screen .boot-subtitle, .boot-screen .start-description, .boot-screen .start-button, .boot-screen .start-hint,
.archive-arriving .system-brand, .archive-arriving .system-context-right, .archive-arriving .hero-copy h1, .archive-arriving .command-hero-photo-wrap, .archive-arriving .hero-role, .archive-arriving .hero-description, .archive-arriving .section-heading, .archive-arriving .command-module {
 animation: archiveReveal 1.8s cubic-bezier(.2,.7,.2,1) both;
}
.boot-screen .welcome-banner { animation: archiveWelcome 1.8s cubic-bezier(.2,.7,.2,1) both !important; visibility:visible !important; animation-delay:2s !important; }
@keyframes archiveWelcome {
 0% { opacity:0; filter:grayscale(1); transform:translateY(12px); }
 40% { opacity:1; filter:grayscale(1); transform:translateY(6px); }
 100% { opacity:1; filter:grayscale(0); transform:translateY(0); }
}
.boot-screen .boot-title { animation-delay:2.25s; }
.boot-screen .boot-subtitle { animation-delay:.65s; }
.boot-screen .start-description { animation-delay:3s; }
.boot-screen .start-button { animation-delay:3.4s; }
.boot-screen .start-hint { animation-delay:3.8s; }
.archive-arriving .system-context-right { animation-delay:0.6645s; }
.archive-arriving .hero-copy h1 { animation-delay:1.6613s; }
.archive-arriving .command-hero-photo-wrap { animation-delay:3.8211s; }
.archive-arriving .hero-role { animation-delay:5.9808s; }
.archive-arriving .hero-description { animation-delay:7.6421s; }
.archive-arriving .section-heading { animation-delay:9.3035s; }
.archive-arriving .command-module { animation-delay:10.6325s; }
.archive-arriving .command-module:nth-child(2) { animation-delay:11.2971s; }
.archive-arriving .command-module:nth-child(3) { animation-delay:11.9616s; }
.archive-arriving .command-module:nth-child(4) { animation-delay:12.6261s; }
.archive-arriving .command-module:nth-child(5) { animation-delay:13.2907s; }
.archive-arriving .command-module:nth-child(6) { animation-delay:13.9552s; }
.archive-arriving .system-brand, .archive-arriving .system-context-right, .archive-arriving .hero-copy h1, .archive-arriving .command-hero-photo-wrap, .archive-arriving .hero-role, .archive-arriving .hero-description, .archive-arriving .section-heading, .archive-arriving .command-module { animation-duration:5.9808s; }
@keyframes archiveReveal {
 0% { opacity:0; clip-path:inset(0 100% 0 0); filter:grayscale(1) brightness(1.6); translate:0 32px; }
 40% { opacity:1; clip-path:inset(0 0 0 0); filter:grayscale(1) brightness(1.2); translate:0 20px; }
 75% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:grayscale(.35); translate:0 5px; }
 100% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:none; translate:0 0; }
}
@media(prefers-reduced-motion:reduce){ .boot-screen .welcome-banner { animation:none !important; opacity:1 !important; } .boot-screen *, .archive-arriving * { animation-duration:.01ms !important; animation-delay:0ms !important; } }
`;
function resume(){try{return sessionStorage.getItem("archive-page")==="archive";}catch{return false;}}
export default function App(){
 const intro=useRef(null);
 const theme=useRef(null);
 const playTheme=()=>{
   if(!theme.current){theme.current=new Audio("/sounds/archive-theme.mp3");theme.current.volume=.8;}
   return theme.current.play();
 };
 useEffect(()=>{
   if(!resume())return;
   try{if(sessionStorage.getItem("archive-module"))return;}catch{}
   const retry=()=>{playTheme().then(()=>window.removeEventListener("pointerdown",retry)).catch(()=>{});};
   playTheme().catch(()=>window.addEventListener("pointerdown",retry));
   return ()=>window.removeEventListener("pointerdown",retry);
 },[]);
 const startMusic=()=>{
   if(!intro.current){intro.current=new Audio("/sounds/intro.mp3");intro.current.loop=true;intro.current.volume=.25;}
   intro.current.play().catch(()=>{});
 };
 const [entered,setEntered]=useState(resume);
 const [arriving,setArriving]=useState(resume);
 useEffect(()=>{if(!arriving)return;const timer=setTimeout(()=>setArriving(false),19936);return ()=>clearTimeout(timer);},[arriving]);
 const enterSystem=()=>{intro.current?.pause();playTheme().catch(()=>{});try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);setArriving(true);setEntered(true);};
 return <ErrorBoundary><style>{styles}</style>{entered?<div className={arriving?"archive-arriving":undefined}><CommandCenter/></div>:<BootScreen onEnter={enterSystem} onStart={startMusic}/>}</ErrorBoundary>;
}
