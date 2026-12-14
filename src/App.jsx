import { useEffect, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

const entranceStyles = `
.archive-entry { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; background: #050608; pointer-events: none; animation: archiveCurtain 3.2s both; overflow: hidden; }
.archive-entry-title { font-size: clamp(2rem, 8vw, 7rem); font-weight: 900; letter-spacing: -.04em; text-align: center; background: linear-gradient(#fff,#a8afb9 55%,#555e69); background-clip: text; color: transparent; animation: archiveTitle 3.2s both; }
.archive-entry i { position: absolute; left: 50%; top: 50%; width: 2px; height: 2px; background: #dce7ef; box-shadow: 0 0 6px #fff; animation: archiveParticle 2.8s both; }
.archive-arriving .command-header, .archive-arriving .hero-copy, .archive-arriving .command-module, .archive-arriving .section-heading { animation: archiveAssemble .85s 2.2s both; }
.archive-arriving .command-module:nth-child(2n) { animation-delay: 2.35s; }
.archive-arriving .command-module:nth-child(3n) { animation-delay: 2.5s; }
@keyframes archiveCurtain { 0%,60% { opacity:1; } 100% { opacity:0; } }
@keyframes archiveTitle { 0% { opacity:0; transform:scale(.7); filter:blur(12px); } 25%,55% { opacity:1; transform:scale(1); filter:blur(0); } 100% { opacity:0; transform:translateY(-35vh) scale(.65); } }
@keyframes archiveParticle { 0%,20% { opacity:0; transform:translate(0,0); } 45% { opacity:.8; } 100% { opacity:0; transform:translate(var(--x),var(--y)); } }
@keyframes archiveAssemble { from { opacity:0; transform:translateY(35px) scale(.97); filter:blur(5px); } to { opacity:1; transform:none; filter:none; } }
@media (prefers-reduced-motion: reduce) { .archive-entry { display:none; } .archive-arriving * { animation-duration: .01ms !important; animation-delay:0ms !important; } }
`;

export default function App(){
  const [entered,setEntered]=useState(false);
  const [arriving,setArriving]=useState(false);
  useEffect(()=>{
    if(!arriving) return;
    const timer=setTimeout(()=>setArriving(false),3400);
    return ()=>clearTimeout(timer);
  },[arriving]);
  const enterSystem=()=>{
    window.scrollTo(0,0);
    setArriving(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setEntered(true);
  };
  return <ErrorBoundary><style>{entranceStyles}</style>{entered?<><div className={arriving?"archive-arriving":undefined}><CommandCenter/></div>{arriving&&<div className="archive-entry" aria-hidden="true">{Array.from({length:72},(_,i)=><i key={i} style={{"--x":Math.cos(i*2.4)*(80+i*5)+"px","--y":Math.sin(i*2.4)*(80+i*5)+"px"}}/>)}<div className="archive-entry-title">HASNAIN’S ARCHIVE</div></div>}</>:<BootScreen onEnter={enterSystem}/>}</ErrorBoundary>;
}
