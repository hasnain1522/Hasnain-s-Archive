import "../styles/metallic-name.css";
export default function MetallicName({name, cinematic=false}){
 return <h1 className={"metallic-name "+(cinematic?"metallic-cinematic":"metallic-identity")} aria-label={name}>{name.split(" ").map((word,i)=><span className="metallic-word" key={i} aria-hidden="true" style={{"--word-index":i}}><span className="metallic-letter" data-letter={word}><span className="metallic-face">{word}</span></span></span>)}</h1>;
}
