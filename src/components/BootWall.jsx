import {useEffect,useRef} from "react";
import "../styles/boot-wall.css";

import { fracture } from "../effects/wall/fractures";
import { collapseWall } from "../effects/wall/collapse";

export default function BootWall({exiting}){
 const ref=useRef(null);
 useEffect(()=>{if(exiting&&ref.current)return collapseWall(ref.current);},[exiting]);
 useEffect(()=>{
  const wall=ref.current,screen=wall.closest(".boot-screen");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen=new WeakSet();
  let seed=0;
  const impact=event=>{
   const el=event.target;
   if(event.animationName!=="bootLand"||!el.matches("[data-impact]")||reduced||seen.has(el)||screen.classList.contains("boot-exiting"))return;
   seen.add(el);
   const target=el.querySelector(".module-name,.enter-button")||el;
   const r=target.getBoundingClientRect(),w=wall.getBoundingClientRect();
   if(!w.width||!w.height)return;
   const hit=document.createElement("div");hit.className="stone-impact";
   hit.style.left=(100*(r.left+r.width/2-w.left)/w.width)+"%";
   hit.style.top=(100*(r.top+r.height/2-w.top)/w.height)+"%";
   hit.style.width=Math.min(228,Math.max(132,r.width*.95))+"px";
   hit.append(fracture(++seed));
   const burst=document.createElement("div");burst.className="stone-burst";
   for(let i=0;i<3;i++){
    const dust=document.createElement("b");dust.style.setProperty("--dx",((i-1)*24)+"px");dust.style.setProperty("--dy",(12+i*7)+"px");dust.style.animationDelay=i*.045+"s";burst.append(dust);
   }
   for(let i=0;i<8;i++){
    const chip=document.createElement("i");
    chip.style.setProperty("--dx",((i-3.5)*9)+"px");
    chip.style.setProperty("--fall",(105+(i*37)%130)+"px");
    chip.style.setProperty("--spin",((i%2?1:-1)*(65+i*29))+"deg");
    chip.style.setProperty("--size",(2+(i%4))+"px");
    chip.style.animationDelay=(i%3)*.025+"s";burst.append(chip);
   }
   hit.append(burst);wall.querySelector(".wall-surface").append(hit);
   burst.addEventListener("animationend",e=>{if(e.target===burst)burst.remove();});
  };
  screen.addEventListener("animationend",impact);
  return()=>{screen.removeEventListener("animationend",impact);wall.querySelectorAll(".stone-impact").forEach(n=>n.remove());};
 },[]);
 return <div ref={ref} className={"boot-wall"+(exiting?" wall-collapse":"")} aria-hidden="true">
  <div className="wall-surface"><div className="masonry"/></div>
  <div className="wall-torch"/><div className="wall-vignette"/>
 </div>;
}
