import {useEffect,useRef} from "react";
import "../styles/boot-wall.css";

export default function BootWall({exiting}){
 const ref=useRef(null);
 useEffect(()=>{
  const wall=ref.current,screen=wall.closest(".boot-screen");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const impact=(event)=>{
   const el=event.target;
   if(event.animationName!=="bootLand" || !el.matches("[data-impact]") || reduced)return;
   const r=el.getBoundingClientRect(),w=wall.getBoundingClientRect();
   const x=r.left+r.width/2,y=r.top+r.height/2;
   const bricks=[...wall.querySelectorAll(".masonry-brick:not(.dislodged)")].map(brick=>{
    const b=brick.getBoundingClientRect();
    return {brick,b,d:Math.hypot((b.left+b.width/2-x)*.65,b.top+b.height/2-y)};
   }).sort((a,b)=>a.d-b.d);
   const nearest=bricks[0];
   if(nearest){
    nearest.brick.classList.add("dislodged");
    nearest.brick.style.setProperty("--kick",x<w.left+w.width/2?"-18px":"18px");
   }
   for(const {brick} of bricks.slice(1,4))brick.classList.add("damaged");
   const hit=document.createElement("div");
   hit.className="stone-impact";hit.style.left=(x-w.left)+"px";hit.style.top=(y-w.top)+"px";
   for(let i=0;i<9;i++){
    const piece=document.createElement("i");piece.style.setProperty("--dx",(i-4)*19+"px");piece.style.setProperty("--spin",((i%2?1:-1)*(110+i*31))+"deg");
    piece.style.setProperty("--size",(5+(i%4)*5)+"px");hit.append(piece);
   }
   wall.append(hit);hit.addEventListener("animationend",e=>{if(e.target===hit)hit.remove();},{once:false});
  };
  screen.addEventListener("animationend",impact);
  return()=>{screen.removeEventListener("animationend",impact);wall.querySelectorAll(".stone-impact").forEach(n=>n.remove());};
 },[]);
 return <div ref={ref} className={"boot-wall"+(exiting?" wall-collapse":"")} aria-hidden="true">
 <div className="masonry">{Array.from({length:16},(_,row)=><div key={row} className={"masonry-row "+(row%2?"offset":"")}>{Array.from({length:9},(_,col)=><div key={col} className="masonry-brick" style={{"--tone":((row*7+col*3)%7)*2+"%","--delay":((15-row)*.024+col*.018)+"s","--angle":((row+col)%5-2)*12+"deg"}}/>)}</div>)}</div>
 <div className="wall-torch"/><div className="wall-vignette"/>
 </div>;
}
