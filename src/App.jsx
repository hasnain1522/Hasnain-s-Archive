import { useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

const styles = `
html,body,#root{overflow-x:clip}
.command-shell,.command-view-active,.command-center{height:auto;max-height:none;overflow:visible}
.command-center{overflow-x:clip}
.boot-screen .start-scan{display:none}
.boot-screen .boot-title{opacity:1;filter:none;transform:none}
.boot-screen .boot-panel{overflow:visible}
.boot-screen .boot-word{display:inline-block;white-space:pre}
.boot-flight,.boot-subtitle,.system-status,.boot-identity,.boot-title,.start-button{backface-visibility:hidden}
.boot-screen .progress-fill{transform-origin:left center}
.boot-screen .boot-header{margin-bottom:clamp(16px,4vh,36px)}
.boot-screen .boot-module .module-name{margin-top:0}
.boot-screen .boot-modules{gap:clamp(12px,3vh,28px)}
.boot-screen .ready-message{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px;margin-top:clamp(16px,3vh,28px);min-height:0;height:auto;opacity:1;visibility:hidden;transition:none}
.boot-screen .ready-message.visible{visibility:visible}
.boot-screen .ready-message .system-status{position:static;grid-column:1;justify-self:start;gap:6px;margin:0}
.boot-screen .ready-message .boot-identity{position:static;grid-column:2;display:flex;justify-content:center;width:100%;margin:0}
.boot-screen .enter-button{max-width:100%}
.boot-screen.boot-running{height:auto;min-height:100dvh;overflow:clip;padding:clamp(12px,2vh,24px) 20px}
.boot-screen.boot-running .boot-panel{height:auto;min-height:calc(100dvh - 48px);padding-bottom:12px}
.boot-screen.boot-running .system-version{position:static;margin-top:auto;padding-top:16px}
.boot-screen:not(.boot-running):not(.boot-launching) .welcome-banner{animation:openingReveal 1.5s 1.1s both}
.boot-screen:not(.boot-running):not(.boot-launching) .boot-title{animation:openingReveal 1.8s 1.45s both}
.boot-screen:not(.boot-running):not(.boot-launching) .start-description{animation:openingReveal 1.2s 2s both}
.boot-screen:not(.boot-running):not(.boot-launching) .start-button{animation:openingReveal 1.2s 2.25s both}
.boot-screen:not(.boot-running):not(.boot-launching) .start-hint{animation:openingReveal 1.1s 2.5s both}
@keyframes openingReveal{0%{opacity:0;transform:translate3d(0,12px,0);filter:grayscale(1)}40%{opacity:1;filter:grayscale(1)}100%{opacity:1;transform:none;filter:grayscale(0)}}
.boot-launching .welcome-banner,.boot-launching .start-description,.boot-launching .start-button,.boot-launching .start-hint,.boot-launching .system-version{animation:bootLeave .65s ease-in both}
.boot-launching .start-description{animation-delay:.15s}
.boot-launching .start-button{animation-delay:.3s}
.boot-launching .start-hint{animation-delay:.45s}
.boot-launching .system-version{animation-delay:.6s}
.boot-running .welcome-banner{visibility:hidden;animation:none}
.boot-running .boot-title,.boot-launching .boot-title{animation:none}
.boot-flight{visibility:hidden}
.boot-flight.landed{visibility:visible}
.boot-running:not(.boot-exiting) .boot-flight.landed,.boot-running:not(.boot-exiting) .boot-subtitle,.boot-running:not(.boot-exiting) .ready-message.visible .system-status,.boot-running:not(.boot-exiting) .boot-identity{animation:bootLand .68s cubic-bezier(.22,.76,.28,1) both}
@keyframes bootLand{0%{opacity:0;transform:translate3d(0,0,0) scale(1.7)}30%{opacity:1}85%{transform:translate3d(0,0,0) scale(.985)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
@keyframes bootLeave{0%{opacity:1;transform:translate3d(0,0,0) scale(1)}65%{opacity:1;transform:translate3d(0,0,0) scale(1.23)}100%{opacity:0;transform:translate3d(0,0,0) scale(1.85)}}
.boot-launching .boot-word,.boot-exiting .boot-word{animation:wordLeave .45s ease-in both;animation-delay:calc(var(--word-index)*.07s)}
@keyframes wordLeave{0%{opacity:1}100%{opacity:0}}
.boot-exiting .boot-flight,.boot-exiting .boot-subtitle,.boot-exiting .system-status,.boot-exiting .boot-identity,.boot-exiting .system-version,.boot-exiting .boot-title{animation:bootLeave .7s ease-in both}
.boot-exiting .boot-flight{animation-delay:calc(var(--flight-index)*.18s)}
.boot-exiting .system-status{animation-delay:.55s}
.boot-exiting .boot-identity{animation-delay:.75s}
.boot-exiting .system-version{animation-delay:.9s}
.boot-exiting .boot-title{animation-delay:1s}
.boot-exiting .boot-flight .boot-word{animation-delay:calc(var(--flight-index)*.18s + var(--word-index)*.07s)}
.boot-exiting .system-status .boot-word{animation-delay:calc(.55s + var(--word-index)*.07s)}
.boot-exiting .boot-identity .boot-word{animation-delay:calc(.75s + var(--word-index)*.07s)}
.archive-arriving .system-brand,.archive-arriving .system-context-right,.archive-arriving .command-hero-photo-wrap,.archive-arriving .hero-role,.archive-arriving .hero-description,.archive-arriving .section-heading,.archive-arriving .command-module{animation:archiveReveal 1.8s cubic-bezier(.2,.7,.2,1) both}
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

.archive-resume{position:fixed;inset:0;z-index:9999;width:100%;height:100%;border:0;background:#050608;color:#d9c28b;font:inherit;letter-spacing:.16em;cursor:pointer;padding:24px}
.archive-resume span{animation:openingReveal 1.8s both}
.resume-touch{display:none}.resume-click{display:inline-block}
@media(pointer:coarse){.resume-touch{display:inline-block}.resume-click{display:none}}
@media(max-width:600px){.boot-screen .ready-message{grid-template-columns:1fr}.boot-screen .ready-message .boot-identity,.boot-screen .ready-message .system-status{grid-column:1}.boot-screen .boot-title{font-size:clamp(1.5rem,7vw,3rem)}}
@media(prefers-reduced-motion:reduce){.boot-screen *, .archive-arriving *, .archive-resume span{animation-duration:.01ms!important;animation-delay:0ms!important}}
`;
function resumeHome(){try{return resume()&&!sessionStorage.getItem("archive-module");}catch{return false;}}
function resume(){try{return sessionStorage.getItem("archive-page")==="archive";}catch{return false;}}
export default function App(){
 const intro=useRef(null);
 const introContext=useRef(null);
 const introBytes=useRef(null);
 const introGain=useRef(null);
 const introActive=useRef(false);
 const theme=useRef(null);
 const pending=useRef(false);
 const [entered,setEntered]=useState(resume);
 const [arriving,setArriving]=useState(false);
 const [awaiting,setAwaiting]=useState(resumeHome);
 const [duration,setDuration]=useState(19936);
 useEffect(()=>{
   if(entered)return;
   // Preload the existing soundtrack while the opening animation plays.
   if(!introBytes.current)introBytes.current=fetch("/sounds/voice/Intro.mp3").then(r=>{if(!r.ok)throw Error("Intro unavailable");return r.arrayBuffer();}).catch(()=>null);
 },[entered]);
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
   if(introContext.current){const ctx=introContext.current,gain=introGain.current;introContext.current=null;introGain.current=null;if(gain&&ctx.state==="running"){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(gain.gain.value,ctx.currentTime);gain.gain.linearRampToValueAtTime(0,ctx.currentTime+.14);setTimeout(()=>ctx.close().catch(()=>{}),160);}else ctx.close().catch(()=>{});}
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
     ctx.resume().then(async()=>{
       let bytes=await introBytes.current;
       if(!bytes){const response=await fetch(url);if(!response.ok)throw Error("Intro audio unavailable");bytes=await response.arrayBuffer();}
       return ctx.decodeAudioData(bytes.slice(0));
     }).then(buffer=>{
       if(!introActive.current||introContext.current!==ctx)return;
       // Measured from the original 9.984s Intro.mp3: skip its quiet lead-in
       // and join two musically similar positions 8.76 seconds apart.
       const sr=buffer.sampleRate;
       const first=Math.round(.75*sr);
       const length=Math.round(8.76*sr);
       const fade=Math.round(.35*sr);
       if(first+length+fade>buffer.length)throw Error("Unexpected intro source length");
       const loop=ctx.createBuffer(buffer.numberOfChannels,length,sr);
       // Compute weights once, not for every channel/sample in the whole track.
       const incoming=new Float32Array(fade),outgoing=new Float32Array(fade);
       for(let i=0;i<fade;i++){const angle=i/Math.max(1,fade-1)*Math.PI/2;incoming[i]=Math.sin(angle);outgoing[i]=Math.cos(angle);}
       for(let ch=0;ch<buffer.numberOfChannels;ch++){
         const input=buffer.getChannelData(ch),output=loop.getChannelData(ch);
         output.set(input.subarray(first,first+length));
         for(let i=0;i<fade;i++)output[i]=input[first+length+i]*outgoing[i]+input[first+i]*incoming[i];
       }
       const source=ctx.createBufferSource();source.buffer=loop;source.loop=true;
       const gain=ctx.createGain();introGain.current=gain;
       gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(.55,ctx.currentTime+.12);
       source.connect(gain);gain.connect(ctx.destination);
       // Play the decoded loop continuously on the audio clock, independently of rendering.
       source.start(0,fade/sr);
     }).catch(error=>{console.warn("Gapless audio unavailable",error);fallback();});
   }catch{fallback();}
 };
 useEffect(()=>{if(!arriving)return;if(!entered)return;const timer=setTimeout(()=>setArriving(false),duration);return ()=>clearTimeout(timer);},[arriving,duration,entered]);
 const enterSystem=()=>{stopMusic();playTheme();setTimeout(()=>{try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);const audio=theme.current;if(audio&&!audio.paused&&Number.isFinite(audio.duration))setDuration(Math.max(250,(audio.duration-audio.currentTime-2)*1000));setEntered(true);setAwaiting(false);},3150);};
 return <ErrorBoundary><style>{styles}</style>{entered?<><div inert={awaiting?true:undefined} style={{visibility:awaiting?"hidden":undefined,"--archive-scale":duration/19936}} className={arriving?"archive-arriving":undefined}><CommandCenter/></div>{awaiting&&<button type="button" onClick={playTheme} className="archive-resume"><span className="resume-touch">TAP ANYWHERE TO RESUME</span><span className="resume-click">CLICK ANYWHERE TO RESUME</span></button>}</>:<BootScreen onEnter={enterSystem} onStart={startMusic}/>}</ErrorBoundary>;
}
