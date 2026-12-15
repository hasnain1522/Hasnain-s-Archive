import {useId} from "react";
import "../styles/metallic-name.css";
export default function MetallicName({name,cinematic=false}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const words=name.split(" ");
 return <h1 className={"metallic-name "+(cinematic?"metallic-cinematic":"metallic-identity")} aria-label={name}>
 <svg className="signature-art" viewBox="0 0 650 245" role="presentation" aria-hidden="true">
 <defs>
 <linearGradient id={id+"face"} x1="0" y1="0" x2=".25" y2="1"><stop stopColor="#d2dbe4"/><stop offset=".16" stopColor="#738591"/><stop offset=".37" stopColor="#121d28"/><stop offset=".58" stopColor="#283847"/><stop offset=".82" stopColor="#9baebb"/><stop offset="1" stopColor="#28343e"/></linearGradient>
 <linearGradient id={id+"rim"} x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#fff5d5"/><stop offset=".17" stopColor="#e9c27a"/><stop offset=".38" stopColor="#93612d"/><stop offset=".56" stopColor="#ffe4a3"/><stop offset=".76" stopColor="#f9d28c"/><stop offset="1" stopColor="#9b652c"/></linearGradient>
 <linearGradient id={id+"light"}><stop stopColor="#fff2c7" stopOpacity="0"/><stop offset=".48" stopColor="#fff2c7" stopOpacity=".9"/><stop offset=".57" stopColor="#fbdc8a" stopOpacity=".28"/><stop offset="1" stopColor="#fff2c7" stopOpacity="0"/></linearGradient>
 <clipPath id={id+"clip"}>{words.map((word,i)=><text key={i} x="15" y={105+i*108} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs">{word}</text>)}</clipPath>
 </defs>
 {words.map((word,i)=><g key={i} className="signature-word" style={{"--word":i}}>
 {[7,5,3].map(d=><text key={d} x={15+d} y={105+i*108+d} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs" fill="#55351a" stroke="#8d5d2d" strokeWidth="1.5">{word}</text>)}
 {cinematic&&<text className="signature-final-glow" x="15" y={105+i*108} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs" fill="none" stroke="#ffc75c" strokeWidth="5" strokeLinejoin="round" aria-hidden="true">{word}</text>}
 <text className="signature-bevel-glow" x="15" y={105+i*108} textLength={i===0?610:460} lengthAdjust="spacingAndGlyphs" fill={"url(#"+id+"face)"} stroke={"url(#"+id+"rim)"} strokeWidth="3.3" strokeLinejoin="round" paintOrder="stroke fill">{word}</text>
 </g>)}
 <g clipPath={"url(#"+id+"clip)"}><rect className="signature-reflection" x="-200" y="0" width="180" height="245" fill={"url(#"+id+"light)"}/></g>
 </svg></h1>;
}
