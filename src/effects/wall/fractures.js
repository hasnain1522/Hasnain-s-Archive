const NS="http://www.w3.org/2000/svg";
export function fracture(seed){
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
export function spreadFractures(surface,wall){
 const bounds=wall.getBoundingClientRect(), points=[], origins=[];
 const extensions=[];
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
    extensions.push({svg,extension});
   }
  });
 }
 // Batch SVG writes after all geometry reads to avoid repeated layout flushes.
 for(const {svg,extension} of extensions)svg.append(extension);
 if(!origins.length)origins.push({x:bounds.width/2,y:bounds.height/2});
 return {points:points.length?points:origins,origins};
}

