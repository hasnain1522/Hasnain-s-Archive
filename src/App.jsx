import { useEffect, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

const styles = `
.boot-screen .start-scan { display:none !important; }
.boot-screen .welcome-banner, .boot-screen .boot-title, .boot-screen .boot-subtitle, .boot-screen .start-description, .boot-screen .start-button, .boot-screen .start-hint,
.archive-arriving .system-brand, .archive-arriving .system-context-right, .archive-arriving .hero-copy h1, .archive-arriving .command-hero-photo-wrap, .archive-arriving .hero-role, .archive-arriving .hero-description, .archive-arriving .section-heading, .archive-arriving .command-module {
 animation: archiveReveal 1.8s cubic-bezier(.2,.7,.2,1) both;
}
.boot-screen .welcome-banner { animation: archiveWelcome 1.8s cubic-bezier(.2,.7,.2,1) both !important; visibility:visible !important; }
@keyframes archiveWelcome {
 0% { opacity:0; filter:grayscale(1); transform:translateY(12px); }
 40% { opacity:1; filter:grayscale(1); transform:translateY(6px); }
 100% { opacity:1; filter:grayscale(0); transform:translateY(0); }
}
.boot-screen .boot-title { animation-delay:.25s; }
.boot-screen .boot-subtitle { animation-delay:.65s; }
.boot-screen .start-description { animation-delay:1s; }
.boot-screen .start-button { animation-delay:1.4s; }
.boot-screen .start-hint { animation-delay:1.8s; }
.archive-arriving .system-context-right { animation-delay:.2s; }
.archive-arriving .hero-copy h1 { animation-delay:.5s; }
.archive-arriving .command-hero-photo-wrap { animation-delay:1.15s; }
.archive-arriving .hero-role { animation-delay:1.8s; }
.archive-arriving .hero-description { animation-delay:2.3s; }
.archive-arriving .section-heading { animation-delay:2.8s; }
.archive-arriving .command-module { animation-delay:3.2s; }
.archive-arriving .command-module:nth-child(2) { animation-delay:3.4s; }
.archive-arriving .command-module:nth-child(3) { animation-delay:3.6s; }
.archive-arriving .command-module:nth-child(4) { animation-delay:3.8s; }
.archive-arriving .command-module:nth-child(5) { animation-delay:4s; }
.archive-arriving .command-module:nth-child(6) { animation-delay:4.2s; }
@keyframes archiveReveal {
 0% { opacity:0; clip-path:inset(0 100% 0 0); filter:grayscale(1) brightness(1.6); translate:0 32px; }
 40% { opacity:1; clip-path:inset(0 0 0 0); filter:grayscale(1) brightness(1.2); translate:0 20px; }
 75% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:grayscale(.35); translate:0 5px; }
 100% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:none; translate:0 0; }
}
@media(prefers-reduced-motion:reduce){ .boot-screen *, .archive-arriving * { animation-duration:.01ms !important; animation-delay:0ms !important; } }
`;
function resume(){try{return sessionStorage.getItem("archive-page")==="archive";}catch{return false;}}
export default function App(){
 const [entered,setEntered]=useState(resume);
 const [arriving,setArriving]=useState(false);
 useEffect(()=>{if(!arriving)return;const timer=setTimeout(()=>setArriving(false),6100);return ()=>clearTimeout(timer);},[arriving]);
 const enterSystem=()=>{try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);setArriving(true);setEntered(true);};
 return <ErrorBoundary><style>{styles}</style>{entered?<div className={arriving?"archive-arriving":undefined}><CommandCenter/></div>:<BootScreen onEnter={enterSystem}/>}</ErrorBoundary>;
}
