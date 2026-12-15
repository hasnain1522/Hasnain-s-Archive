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


// The wall remains a single static texture until ENTER ARCHIVE.
// Only the final collapse uses a small, capped-resolution canvas.
function collapseWall(wall){
 const surface=wall.querySelector(".wall-surface"), masonry=wall.querySelector(".masonry");
 if(!surface||!masonry||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return ()=>{};
 const style=getComputedStyle(masonry);
 const url=style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
 const [tileW,tileH]=style.backgroundSize.split(" ").map(parseFloat);
 if(!url||!tileW||!tileH)return ()=>{};
 const image=new Image();let frame=0,disposed=false,canvas;
 const startedAt=performance.now();
 image.onload=()=>{
  if(disposed)return;
  const width=wall.clientWidth,height=wall.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio||1,1.25,Math.sqrt(1800000/(width*height)));
  canvas=document.createElement("canvas");canvas.className="wall-collapse-canvas";
  canvas.width=Math.ceil(width*ratio);canvas.height=Math.ceil(height*ratio);
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  const atlas=document.createElement("canvas");atlas.width=192;atlas.height=72;
  atlas.getContext("2d").drawImage(image,0,0,192,72);
  const bw=tileW/2,bh=tileH/2,rows=Math.ceil(height/bh);
  const bricks=[];
  for(let row=0;row<rows;row++){
   for(let col=0,x=row%2?-bw/2:0;x<width;col++,x+=bw){
    const hash=((row*73+col*41)%101)/101;
    bricks.push({x,y:row*bh,sx:row%2?48:(col%2)*96,sy:row%2?36:0,
     delay:(1-row/Math.max(1,rows-1))*.28+hash*.24,
     duration:.73+hash*.22,angle:(hash-.5)*.85,drift:(hash-.5)*44});
   }
  }
  const draw=(now)=>{
   if(disposed)return;
   const t=(now-startedAt-1350)/1000;
   if(t<0){frame=requestAnimationFrame(draw);return;}
   if(!canvas.isConnected){
    surface.prepend(canvas);wall.classList.add("canvas-collapse-active");
   }
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
   let remaining=false;
   for(const b of bricks){
    const progress=(t-b.delay)/b.duration;
    if(progress>=1)continue;
    remaining=true;
    if(progress<=0){ctx.drawImage(atlas,b.sx,b.sy,96,36,b.x,b.y,bw,bh);continue;}
    const f=progress,gravity=f*f,fall=(height-b.y+bh+100)*gravity;
    const pop=Math.sin(Math.min(1,f*2)*Math.PI)*.14;
    ctx.save();ctx.translate(b.x+bw/2+b.drift*f,b.y+bh/2+fall);
    ctx.rotate(b.angle*f);ctx.scale(1+pop,Math.max(.55,1+pop-.32*f));
    ctx.globalAlpha=f>.87?(1-f)/.13:1;
    ctx.fillStyle="#191816";ctx.fillRect(-bw/2+2,-bh/2+3,bw,bh);
    ctx.drawImage(atlas,b.sx,b.sy,96,36,-bw/2,-bh/2,bw,bh);ctx.restore();
   }
   if(remaining)frame=requestAnimationFrame(draw);
  };
  frame=requestAnimationFrame(draw);
 };
 image.src=url;
 return ()=>{disposed=true;cancelAnimationFrame(frame);canvas?.remove();wall.classList.remove("canvas-collapse-active");};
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
