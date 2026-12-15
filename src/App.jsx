import { useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";

// Load the original CSS as text to preserve its runtime cascade order.
import styles from "./styles/app-transitions.css?raw";
import { useBootMusic } from "./audio/useBootMusic";
function resumeHome(){try{return resume()&&!sessionStorage.getItem("archive-module");}catch{return false;}}
function resume(){try{return sessionStorage.getItem("archive-page")==="archive";}catch{return false;}}
export default function App(){
 const theme=useRef(null);
 const pending=useRef(false);
 const [entered,setEntered]=useState(resume);
 const [arriving,setArriving]=useState(false);
 const [awaiting,setAwaiting]=useState(resumeHome);
 const [duration,setDuration]=useState(19936);
 const { startMusic, stopMusic } = useBootMusic(entered);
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
 useEffect(()=>{if(!arriving)return;if(!entered)return;const timer=setTimeout(()=>setArriving(false),duration);return ()=>clearTimeout(timer);},[arriving,duration,entered]);
 const enterSystem=()=>{stopMusic();playTheme();setTimeout(()=>{try{sessionStorage.setItem("archive-page","archive");sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} window.scrollTo(0,0);const audio=theme.current;if(audio&&!audio.paused&&Number.isFinite(audio.duration))setDuration(Math.max(250,(audio.duration-audio.currentTime-2)*1000));setEntered(true);setAwaiting(false);},3150);};
 return <ErrorBoundary><style>{styles}</style>{entered?<><div inert={awaiting?true:undefined} style={{visibility:awaiting?"hidden":undefined,"--archive-scale":duration/19936}} className={arriving?"archive-arriving":undefined}><CommandCenter/></div>{awaiting&&<button type="button" onClick={playTheme} className="archive-resume"><span className="resume-touch">TAP ANYWHERE TO RESUME</span><span className="resume-click">CLICK ANYWHERE TO RESUME</span></button>}</>:<BootScreen onEnter={enterSystem} onStart={startMusic}/>}</ErrorBoundary>;
}
