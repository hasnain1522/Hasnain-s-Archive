import {useId} from "react";
import "../styles/metallic-name.css";
export default function MetallicName({name,cinematic=false}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const words=name.split(" ");
 return <h1 className={"metallic-name "+(cinematic?"metallic-cinematic":"metallic-identity")} aria-label={name}>
 <svg className="signature-art" viewBox="0 0 650 245" role="presentation" aria-hidden="true">
 <defs>
 <linearGradient id={id+"face"} x1="0" y1="0" x2=".25" y2="1"><stop stopColor="#9ba4b3"/><stop offset=".20" stopColor="#303c4b"/><stop offset=".42" stopColor="#0b111a"/><stop offset=".56" stopColor="#202d3d"/><stop offset=".77" stopColor="#65717c"/><stop offset="1" stopColor="#141c27"/></linearGradient>
 <linearGradient id={id+"rim"} x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#ffefbe"/><stop offset=".25" stopColor="#ad8848"/><stop offset=".48" stopColor="#4b3520"/><stop offset=".66" stopColor="#e7ca89"/><stop offset="1" stopColor="#78532b"/></linearGradient>
 <linearGradient id={id+"light"}><stop stopColor="#fff2c7" stopOpacity="0"/><stop offset=".48" stopColor="#fff2c7" stopOpacity=".9"/><stop offset=".57" stopColor="#fbdc8a" stopOpacity=".28"/><stop offset="1" stopColor="#fff2c7" stopOpacity="0"/></linearGradient>
 <clipPath id={id+"clip"}>{words.map((word,i)=><text key={i} x="15" y={105+i*108} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs">{word}</text>)}</clipPath>
 </defs>
 {words.map((word,i)=><g key={i} className="signature-word" style={{"--word":i}}>
 {[5,3].map(d=><text key={d} x={15+d} y={105+i*108+d} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs" fill="#17120c" stroke="#533d20" strokeWidth="2">{word}</text>)}
 <text x="15" y={105+i*108} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs" fill={"url(#"+id+"face)"} stroke={"url(#"+id+"rim)"} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke fill">{word}</text>
 </g>)}
 <g clipPath={"url(#"+id+"clip)"}><rect className="signature-reflection" x="-200" y="0" width="180" height="245" fill={"url(#"+id+"light)"}/></g>
 </svg></h1>;
}
