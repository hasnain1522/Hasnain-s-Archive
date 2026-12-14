import "../styles/metallic-name.css";
export default function MetallicName({name, cinematic=false}){
 return <h1 className={"metallic-name "+(cinematic?"metallic-cinematic":"metallic-identity")} aria-label={name}>
 {name.toUpperCase().split(" ").map((word,w)=><span className="metallic-word" key={w} aria-hidden="true">{[...word].map((letter,i)=><span className="metallic-letter" data-letter={letter} key={i} style={{"--letter-index":w*8+i}}><span className="metallic-face">{letter}</span></span>)}</span>)}
 </h1>;
}
