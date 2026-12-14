const words=(value)=>String(value).split(" ").map((word,i)=><span key={i} className="boot-word" style={{"--word-index":i}}>{word}{i < String(value).split(" ").length-1?"\u00a0":""}</span>);
function BootModule({ module, progress, completed, active }) {
  const isOnline = completed || progress >= 100;

  return (
    <div className={`boot-module ${active ? "active" : ""}`}>
      <div className="boot-module-header">
        <span className="module-name">{words(module.name)}</span>

        <span className={`module-status ${isOnline ? "online" : ""}`}>
          {isOnline ? "ONLINE" : `${progress}%`}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: "100%", transform: `scaleX(${progress / 100})`, transformOrigin: "left center", transition: "transform 110ms linear" }}
        />
      </div>
    </div>
  );
}

export default BootModule;