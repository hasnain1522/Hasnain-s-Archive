import {useEffect,useRef} from "react";
import "../styles/boot-wall.css";

const NS="http://www.w3.org/2000/svg";
function fracture(seed){
 let n=seed+17;
 const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
 const svg=document.createElementNS(NS,"svg");
 svg.setAttribute("viewBox","0 0 240 130");
 svg.setAttribute("class","stone-fracture");
 const paths=[];
 for(let branch=0;branch<5;branch++){
  const angle=(branch/5)*Math.PI*2+random()*.5;
  let x=120+(random()-.5)*12,y=65+(random()-.5)*8;
  let d="M"+x.toFixed(1)+" "+y.toFixed(1);
  for(let step=0;step<5;step++){
   const a=angle+(random()-.5)*.9;
   const length=8+random()*15;
   x=Math.max(5,Math.min(235,x+Math.cos(a)*length*1.4));
   y=Math.max(4,Math.min(126,y+Math.sin(a)*length*.75));
   d+=" L"+x.toFixed(1)+" "+y.toFixed(1);
   if(step===2||step===3){
    const t=angle+(random()>.5?1:-1)*(.65+random()*.55);
    const bx=x+Math.cos(t)*12,by=y+Math.sin(t)*10;
    paths.push({d:"M"+x+" "+y+" L"+bx+" "+by+" l"+(Math.cos(t+.4)*10)+" "+(Math.sin(t+.4)*7),width:.65});
   }
  }
  paths.push({d,width:1.3+random()*.8});
 }
 for(const {d,width} of paths){
  for(const edge of [true,false]){
   const p=document.createElementNS(NS,"path");
   p.setAttribute("d",d);p.setAttribute("fill","none");p.setAttribute("stroke",edge?"#8e8777":"#090908");
   p.setAttribute("stroke-width",String(width+(edge?.8:0)));
   p.setAttribute("stroke-linejoin","miter");
   if(edge){p.setAttribute("transform","translate(.45 1.1)");p.setAttribute("opacity",".48");}
   svg.append(p);
  }
 }
 const pit=document.createElementNS(NS,"path");
 pit.setAttribute("d","M111 62 L119 58 127 62 130 68 122 74 114 70Z");
 pit.setAttribute("fill","#11110f");pit.setAttribute("stroke","#514d44");pit.setAttribute("stroke-width","1");
 svg.append(pit);
 return svg;
}


// Extend existing stone fractures, keeping their original paths visible.
function spreadFractures(surface,wall){
 const bounds=wall.getBoundingClientRect(), points=[], origins=[];
 for(const hit of surface.querySelectorAll(".stone-impact")){
  const box=hit.getBoundingClientRect();
  origins.push({x:box.left+box.width/2-bounds.left,y:box.top+box.height/2-bounds.top});
  const svg=hit.querySelector(".stone-fracture");
  if(!svg)continue;
  const matrix=svg.getScreenCTM();
  const paths=[...svg.querySelectorAll('path[stroke="#090908"]')].map(p=>({p,length:p.getTotalLength()}));
  // Sample the actual damage, rather than assume a bottom-to-top collapse.
  if(matrix)for(const {p,length} of paths){
   for(let i=0;i<=4;i++){
    const pt=p.getPointAtLength(length*i/4).matrixTransform(matrix);
    points.push({x:pt.x-bounds.left,y:pt.y-bounds.top});
   }
  }
  paths.sort((a,b)=>b.length-a.length).slice(0,5).forEach(({p,length},i)=>{
   const end=p.getPointAtLength(length),before=p.getPointAtLength(Math.max(0,length-9));
   const direction=Math.atan2(end.y-before.y,end.x-before.x);
   let x=end.x,y=end.y,d="M"+x+" "+y;
   for(let j=0;j<5;j++){
    const angle=direction+Math.sin((i+1)*3+j*2)*.48;
    x+=Math.cos(angle)*(10+j*3);y+=Math.sin(angle)*(10+j*3);
    d+=" L"+x.toFixed(1)+" "+y.toFixed(1);
   }
   for(const edge of [true,false]){
    const extension=document.createElementNS(NS,"path");
    extension.setAttribute("class","fracture-extension");
    extension.setAttribute("d",d);extension.setAttribute("pathLength","1");
    extension.setAttribute("fill","none");extension.setAttribute("stroke",edge?"#8e8777":"#090908");
    extension.setAttribute("stroke-width",edge?"2.7":"1.9");
    if(edge){extension.setAttribute("transform","translate(.45 1.1)");extension.setAttribute("opacity",".48");}
    extension.style.animationDelay=(i*.025)+"s";
    svg.append(extension);
   }
  });
 }
 if(!origins.length)origins.push({x:bounds.width/2,y:bounds.height/2});
 return {points:points.length?points:origins,origins};
}

// Build individual textured bricks only when leaving the boot screen.
// Reuse the browser's already-loaded wall texture without parsing its SVG URL.
function collapseWall(wall){
 const surface=wall.querySelector(".wall-surface"),masonry=wall.querySelector(".masonry");
 if(!surface||!masonry||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const style=getComputedStyle(masonry);
 const width=wall.clientWidth,height=wall.clientHeight;
 if(!width||!height)return;
 const [tileW,tileH]=style.backgroundSize.split(" ").map(parseFloat);
 const bw=(tileW||192)/2,bh=(tileH||72)/2;
 const rows=Math.ceil(height/bh);
 const {points,origins}=spreadFractures(surface,wall);
 const layer=document.createElement("div");layer.className="wall-brick-collapse";
 layer.style.setProperty("--brick-texture",style.backgroundImage);
 layer.style.setProperty("--brick-tile-size",style.backgroundSize);
 const fragment=document.createDocumentFragment(),bricks=[];
 // Release bricks at the existing cracks, then propagate to undamaged areas.
 for(let row=0;row<rows;row++){
  for(let col=0,x=row%2?-bw/2:0;x<width;col++,x+=bw){
   const cx=x+bw/2,cy=row*bh+bh/2;
   const distance=list=>Math.min(...list.map(pt=>Math.hypot(cx-pt.x,cy-pt.y)));
   const score=.82*distance(points)+.18*distance(origins);
   bricks.push({x,y:row*bh,row,col,score});
  }
 }
 bricks.sort((a,b)=>a.score-b.score);
 bricks.forEach((b,index)=>{
  const brick=document.createElement("div");brick.className="exit-brick";
  const hash=((b.row*73+b.col*41)%101)/101;
  brick.style.cssText=[
   "left:"+b.x+"px","top:"+b.y+"px","width:"+bw+"px","height:"+bh+"px",
   "background-position:"+(-b.x)+"px "+(-b.y)+"px",
   "--release:"+(0.78+index/Math.max(1,bricks.length-1)*1.25)+"s",
   "--fall:"+(height-b.y+bh+100)+"px",
   "--drift:"+((hash-.5)*72)+"px",
   "--turn:"+((hash-.5)*100)+"deg",
   "--duration:"+(.77+hash*.15)+"s"
  ].join(";");
  fragment.append(brick);
 });
 layer.append(fragment);surface.prepend(layer);
 wall.classList.add("brick-collapse-active");
 return ()=>{layer.remove();wall.classList.remove("brick-collapse-active");};
}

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
