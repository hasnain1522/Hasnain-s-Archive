import { useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

const styles = `
.boot-screen .boot-title { filter:none !important; opacity:1; }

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
@keyframes archiveReveal { 0%{opacity:0;transform:translate3d(0,18px,0);filter:grayscale(1)} 35%{opacity:1;filter:grayscale(1)} 100%{opacity:1;transform:none;filter:grayscale(0)} }
html,body,#root { overflow-x:clip; }
.command-shell,.command-view-active,.command-center { height:auto !important; max-height:none !important; overflow:visible !important; }
.command-center { overflow-x:clip !important; }
.boot-screen.boot-running { height:auto; min-height:100dvh; overflow:clip; padding:clamp(12px,2vh,24px) 20px; }
.boot-screen.boot-running .boot-panel { height:auto; min-height:calc(100dvh - 48px); overflow:visible; padding-bottom:12px; }
.boot-screen .boot-header { margin-bottom:clamp(16px,4vh,36px); }
.boot-screen .boot-modules { gap:clamp(12px,3vh,28px); }
.boot-screen .boot-module .module-name { margin-top:0; }
.boot-screen .ready-message { display:grid !important; grid-template-columns:1fr auto 1fr; gap:12px !important; margin-top:clamp(16px,3vh,28px); align-items:center !important; }
.boot-screen .ready-message .system-status { grid-column:1; justify-self:start; }
.boot-screen .ready-message .boot-identity { grid-column:2; }
.boot-screen.boot-running .system-version { position:static; margin-top:auto; padding-top:16px; }
.boot-screen .boot-title { transform:none; }
.boot-running .welcome-banner { visibility:hidden !important; animation:none !important; }
.boot-running .boot-title { animation:none; opacity:1; filter:none; }
.boot-launching .welcome-banner,.boot-launching .start-description,.boot-launching .start-button,.boot-launching .start-hint,.boot-launching .system-version { animation:flightOut .6s ease-in both !important; }
.boot-launching .start-description { animation-delay:.2s !important; }
.boot-launching .start-button { animation-delay:.4s !important; }
.boot-launching .start-hint { animation-delay:.6s !important; }
.boot-launching .system-version { animation-delay:.8s !important; }
@keyframes flightOut { 0%{opacity:1;transform:scale(1)} 65%{opacity:1;transform:scale(1.35)} 100%{opacity:0;transform:scale(2.4)} }
.boot-flight { visibility:hidden; }
.boot-flight.landed { visibility:visible; animation:flightIn .55s cubic-bezier(.15,.75,.3,1) both; }
@keyframes flightIn { 0%{opacity:0;transform:scale(2.1)} 65%{opacity:1;transform:scale(.98)} 100%{opacity:1;transform:none} }
.boot-running .boot-subtitle,.boot-running .ready-message.visible .system-status,.boot-running .boot-identity,.boot-running .system-version { animation:flightIn .55s ease-out both; --flight-x:40vw; }
.boot-cracks { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:5; }
.boot-cracks path { fill:none; stroke:rgba(190,225,240,.36); stroke-width:1; vector-effect:non-scaling-stroke; stroke-dasharray:1; stroke-dashoffset:1; }
.boot-cracks .crack-hit path { animation:crackGrow .35s .4s ease-out forwards; }
@keyframes crackGrow { to{stroke-dashoffset:0} }
.boot-exiting .boot-flight,.boot-exiting .boot-subtitle,.boot-exiting .system-status,.boot-exiting .boot-identity,.boot-exiting .system-version,.boot-exiting .boot-title { animation:flightOut .65s ease-in both !important; }
.boot-exiting .boot-flight { animation-delay:calc(var(--flight-index)*.18s) !important; }
.boot-exiting .system-status { animation-delay:.55s !important; }
.boot-exiting .boot-identity { animation-delay:.75s !important; }
.boot-exiting .system-version { animation-delay:.95s !important; }
.boot-exiting .boot-title { animation-delay:1.1s !important; }
.boot-exiting .boot-cracks .crack-hit path { animation:crackHeal .9s var(--crack-delay) ease-in both; }
@keyframes crackHeal { from{stroke-dashoffset:0} to{stroke-dashoffset:1} }
.boot-word { display:inline-block; }
.boot-launching .boot-word,.boot-exiting .boot-word { animation:none; }
.boot-flight.landed .boot-word { animation:none; }
.boot-exiting .boot-flight .boot-word { animation:none; }
@media(max-width:600px){.boot-screen .ready-message{grid-template-columns:1fr !important;}.boot-screen .ready-message .boot-identity{grid-column:1;}.boot-screen .ready-message .system-status{grid-column:1;}.boot-screen .boot-title{font-size:clamp(1.5rem,7vw,3rem);}}
@media(prefers-reduced-motion:reduce){.boot-cracks{display:none}}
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
.boot-screen .boot-title{animation: titleClear 1.2s 1.5s both!important;filter:none!important;transform:none!important}
@keyframes titleClear{from{opacity:0;translate:0 12px}to{opacity:1;translate:0 0}}
.boot-screen.boot-running .boot-title{animation:none!important;opacity:1}
.boot-screen.boot-exiting .boot-title{animation:flightOut .65s 1.1s both!important}
.boot-screen .ready-message.visible .system-status{animation:flightIn .7s cubic-bezier(.15,.75,.3,1) both}
.boot-screen .ready-message .boot-identity{animation:flightIn .7s cubic-bezier(.15,.75,.3,1) both}
.boot-screen .boot-word{white-space:pre}
.boot-screen .ready-message .system-status{gap:6px}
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
       // Remove quiet padding before constructing a continuous PCM loop.
       let first=0,last=buffer.length;
       const samples=buffer.getChannelData(0), windowSize=Math.max(1,Math.floor(buffer.sampleRate*.02));
       const audible=(start)=>{let sum=0;for(let i=start;i<Math.min(start+windowSize,samples.length);i++)sum+=samples[i]*samples[i];return Math.sqrt(sum/windowSize)>.012;};
       while(first+windowSize<last&&!audible(first))first+=windowSize;
       while(last-windowSize>first&&!audible(last-windowSize))last-=windowSize;
       const trimmed=last-first;
       const overlap=Math.min(1.2,trimmed/buffer.sampleRate/4);
       const length=trimmed-Math.floor(overlap*buffer.sampleRate);
       const fade=Math.floor(overlap*buffer.sampleRate);
       const loop=ctx.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
       for(let ch=0;ch<buffer.numberOfChannels;ch++){
         const input=buffer.getChannelData(ch),output=loop.getChannelData(ch);
         for(let i=0;i<length;i++)output[i]=i<fade?input[first+length+i]*Math.cos(i/fade*Math.PI/2)+input[first+i]*Math.sin(i/fade*Math.PI/2):input[first+i];
       }
       const source=ctx.createBufferSource();source.buffer=loop;source.loop=true;
       const gain=ctx.createGain();gain.gain.value=.55;source.connect(gain);gain.connect(ctx.destination);source.start();
     }).catch(error=>{console.warn("Gapless audio unavailable",error);fallback();});
   }catch{fallback();}
 };
 useEffect(()=>{if(!arriving)return;if(!entered)return;const timer=setTimeout(()=>setArriving(false),duration);return ()=>clearTimeout(timer);},[arriving,duration,entered]);
 const enterSystem=()=>{stopMusic();playTheme();setTimeout(()=>{try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);setEntered(true);setAwaiting(false);},2850);};
 return <ErrorBoundary><style>{styles}</style>{entered?<><div inert={awaiting?true:undefined} style={{visibility:awaiting?"hidden":undefined,"--archive-scale":duration/19936}} className={arriving?"archive-arriving":undefined}><CommandCenter/></div>{awaiting&&<button type="button" onClick={playTheme} className="archive-resume"><span className="resume-touch">TAP ANYWHERE TO RESUME</span><span className="resume-click">CLICK ANYWHERE TO RESUME</span></button>}</>:<BootScreen onEnter={enterSystem} onStart={startMusic}/>}</ErrorBoundary>;
}
