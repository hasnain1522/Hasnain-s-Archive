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
.archive-arriving .system-context-right { animation-delay:calc(0.6645s * var(--archive-scale, 1)); }
.archive-arriving .hero-copy h1 { animation-delay:calc(1.6613s * var(--archive-scale, 1)); }
.archive-arriving .command-hero-photo-wrap { animation-delay:calc(3.8211s * var(--archive-scale, 1)); }
.archive-arriving .hero-role { animation-delay:calc(5.9808s * var(--archive-scale, 1)); }
.archive-arriving .hero-description { animation-delay:calc(7.6421s * var(--archive-scale, 1)); }
.archive-arriving .section-heading { animation-delay:calc(9.3035s * var(--archive-scale, 1)); }
.archive-arriving .command-module { animation-delay:calc(10.6325s * var(--archive-scale, 1)); }
.archive-arriving .command-module:nth-child(2) { animation-delay:calc(11.2971s * var(--archive-scale, 1)); }
.archive-arriving .command-module:nth-child(3) { animation-delay:calc(11.9616s * var(--archive-scale, 1)); }
.archive-arriving .command-module:nth-child(4) { animation-delay:calc(12.6261s * var(--archive-scale, 1)); }
.archive-arriving .command-module:nth-child(5) { animation-delay:calc(13.2907s * var(--archive-scale, 1)); }
.archive-arriving .command-module:nth-child(6) { animation-delay:calc(13.9552s * var(--archive-scale, 1)); }
.archive-arriving .system-brand, .archive-arriving .system-context-right, .archive-arriving .hero-copy h1, .archive-arriving .command-hero-photo-wrap, .archive-arriving .hero-role, .archive-arriving .hero-description, .archive-arriving .section-heading, .archive-arriving .command-module { animation-duration:calc(5.9808s * var(--archive-scale, 1)); }
@keyframes archiveReveal {
 0% { opacity:0; clip-path:inset(0 100% 0 0); filter:grayscale(1) brightness(1.6); translate:0 32px; }
 40% { opacity:1; clip-path:inset(0 0 0 0); filter:grayscale(1) brightness(1.2); translate:0 20px; }
 75% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:grayscale(.35); translate:0 5px; }
 100% { opacity:1; clip-path:inset(0 -10% 0 -10%); filter:none; translate:0 0; }
}
.boot-screen.boot-exiting .boot-panel, .boot-screen .system-start.start-exiting { animation: archiveZoomOut .45s ease-in both !important; pointer-events:none; }
@keyframes archiveZoomOut { from { opacity:1; transform:scale(1); } to { opacity:0; transform:scale(.72); } }
.archive-resume { position:fixed; inset:0; z-index:9999; width:100%; height:100%; border:0; background:#050608; color:#d9c28b; font:inherit; letter-spacing:.16em; cursor:pointer; padding:24px; }
.archive-resume span { animation: resumeReveal 1.8s cubic-bezier(.2,.7,.2,1) both; }
@keyframes resumeReveal {
 0% { opacity:0; clip-path:inset(0 100% 0 0); filter:grayscale(1); transform:translateY(12px); }
 45% { opacity:1; clip-path:inset(0 0 0 0); filter:grayscale(1); transform:translateY(6px); }
 100% { opacity:1; clip-path:inset(-20% -20% -20% -20%); filter:grayscale(0); transform:translateY(0); }
}
.resume-touch { display:none; }
.resume-click { display:inline-block; }
@media(pointer:coarse){.resume-touch{display:inline-block}.resume-click{display:none}}
@media(prefers-reduced-motion:reduce){ .archive-resume span { animation:none; } .boot-screen .welcome-banner { animation:none !important; opacity:1 !important; } .boot-screen *, .archive-arriving * { animation-duration:.01ms !important; animation-delay:0ms !important; } }
`;
function resumeHome(){try{return resume()&&!sessionStorage.getItem("archive-module");}catch{return false;}}
function resume(){try{return sessionStorage.getItem("archive-page")==="archive";}catch{return false;}}
export default function App(){
 const intro=useRef(null);
 const introContext=useRef(null);
 const introActive=useRef(false);
 const theme=useRef(null);
 const pending=useRef(false);
 const [entered,setEntered]=useState(resume);
 const [arriving,setArriving]=useState(false);
 const [awaiting,setAwaiting]=useState(resumeHome);
 const [duration,setDuration]=useState(19936);
 const playTheme=()=>{
   if(pending.current)return;
   pending.current=true;
   if(!theme.current){theme.current=new Audio("/sounds/voice/main_theme.mp3");theme.current.volume=.8;theme.current.loop=false;}
   const audio=theme.current;
   audio.play().then(()=>{
     if(Number.isFinite(audio.duration))setDuration(Math.max(0,(audio.duration-2)*1000));
     setAwaiting(false);setArriving(true);
   }).catch(error=>{console.error("Archive soundtrack playback failed",error);setAwaiting(false);setArriving(true);}).finally(()=>{pending.current=false;});
 };
 const stopMusic=()=>{
   introActive.current=false;
   intro.current?.pause();
   if(introContext.current){introContext.current.close().catch(()=>{});introContext.current=null;}
 };
 const startMusic=()=>{
   if(introActive.current)return;
   introActive.current=true;
   const url="/sounds/voice/Intro.mp3";
   const fallback=()=>{
     if(!introActive.current)return;
     const audio=new Audio(url);audio.loop=true;audio.volume=.55;intro.current=audio;
     audio.play().catch(error=>console.error("Boot soundtrack playback failed",error));
   };
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context){fallback();return;}
   try{
     const ctx=new Context();introContext.current=ctx;
     ctx.resume().then(()=>fetch(url)).then(response=>{if(!response.ok)throw Error("Intro audio unavailable");return response.arrayBuffer();}).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
       if(!introActive.current||introContext.current!==ctx)return;
       const overlap=Math.min(.35,buffer.duration/4);
       const length=Math.floor((buffer.duration-overlap)*buffer.sampleRate);
       const fade=Math.floor(overlap*buffer.sampleRate);
       const loop=ctx.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
       for(let ch=0;ch<buffer.numberOfChannels;ch++){
         const input=buffer.getChannelData(ch),output=loop.getChannelData(ch);
         for(let i=0;i<length;i++)output[i]=i<fade?input[length+i]*Math.cos(i/fade*Math.PI/2)+input[i]*Math.sin(i/fade*Math.PI/2):input[i];
       }
       const source=ctx.createBufferSource();source.buffer=loop;source.loop=true;
       const gain=ctx.createGain();gain.gain.value=.55;source.connect(gain);gain.connect(ctx.destination);source.start();
     }).catch(error=>{console.warn("Gapless audio unavailable",error);fallback();});
   }catch{fallback();}
 };
 useEffect(()=>{if(!arriving)return;const timer=setTimeout(()=>setArriving(false),duration);return ()=>clearTimeout(timer);},[arriving,duration]);
 const enterSystem=()=>{stopMusic();playTheme();setTimeout(()=>{try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);setEntered(true);setAwaiting(false);},450);};
 return <ErrorBoundary><style>{styles}</style>{entered?<><div inert={awaiting?true:undefined} style={{visibility:awaiting?"hidden":undefined,"--archive-scale":duration/19936}} className={arriving?"archive-arriving":undefined}><CommandCenter/></div>{awaiting&&<button type="button" onClick={playTheme} className="archive-resume"><span className="resume-touch">TAP ANYWHERE TO RESUME</span><span className="resume-click">CLICK ANYWHERE TO RESUME</span></button>}</>:<BootScreen onEnter={enterSystem} onStart={startMusic}/>}</ErrorBoundary>;
}
