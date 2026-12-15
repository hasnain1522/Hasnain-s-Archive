import { spreadFractures } from "./fractures.js";

// Build individual textured bricks only when leaving the boot screen.
// Reuse the browser's already-loaded wall texture without parsing its SVG URL.
export function collapseWall(wall){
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
   // Compare squared distances first: one square root per list, no temporary arrays.
   const distance=list=>{
    let nearest=Infinity;
    for(const pt of list){const dx=cx-pt.x,dy=cy-pt.y;const squared=dx*dx+dy*dy;if(squared<nearest)nearest=squared;}
    return Math.sqrt(nearest);
   };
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

