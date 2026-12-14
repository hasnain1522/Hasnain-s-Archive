import {useEffect,useRef} from "react";
import "../styles/boot-wall.css";
export default function BootWall({exiting}){
 const ref=useRef(null);
 useEffect(()=>{
  const wall=ref.current, screen=wall.closest(".boot-screen");
  const seen=new WeakSet();
  const timers=new Set();
  const impact=(el)=>{
   if(seen.has(el))return;seen.add(el);
   const timer=setTimeout(()=>{
    timers.delete(timer);if(!el.isConnected||!wall.isConnected)return;
    const a=el.getBoundingClientRect(),b=wall.getBoundingClientRect();
    const hit=document.createElement("div");hit.className="wall-impact";
    hit.style.left=(a.left+a.width/2-b.left)+"px";hit.style.top=(a.top+a.height/2-b.top)+"px";
    hit.style.width=Math.min(300,Math.max(90,a.width))+"px";
    hit.innerHTML='<svg viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M8 57L48 48 68 64 92 39 118 55 151 42 181 63 212 43 246 55 290 38 M68 64L55 91 30 104 M92 39L82 14 48 5 M151 42L142 16 166 3 M181 63L192 88 228 110 M246 55L263 81 298 92 M118 55L129 86 109 112" /></svg>';
    for(let i=0;i<6;i++){const chip=document.createElement("i");chip.style.setProperty("--dx",((i-2.5)*24)+"px");chip.style.setProperty("--spin",((i%2?1:-1)*(90+i*35))+"deg");chip.style.left=(15+i*13)+"%";chip.style.width=(5+i%3*4)+"px";chip.style.animationDelay=i*.035+"s";hit.append(chip);}
    wall.append(hit);
   },480);timers.add(timer);
  };
  const scan=()=>screen.querySelectorAll(".boot-flight.landed,.boot-running .boot-subtitle,.ready-message.visible .system-status,.boot-identity .enter-button").forEach(impact);
  const observer=new MutationObserver(scan);observer.observe(screen,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});scan();
  return()=>{observer.disconnect();timers.forEach(clearTimeout);};
 },[]);
 return <div ref={ref} className={"boot-wall"+(exiting?" wall-collapse":"")} aria-hidden="true"><div className="wall-masonry">{Array.from({length:24},(_,i)=><div className="wall-block" key={i} style={{"--fall":(i%6)*.045+Math.floor(i/6)*.08+"s","--tilt":((i%5)-2)*7+"deg"}}/>)}</div><div className="wall-light"/></div>;
}
