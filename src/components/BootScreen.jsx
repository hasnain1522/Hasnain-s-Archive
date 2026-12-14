import { useEffect, useRef, useState } from "react";
import BootModule from "./BootModule";
import { audioEngine } from "../audio/AudioEngine";
import { BOOT_MODULES, BOOT_TIMING } from "../data/bootData";
import { SYSTEM_IDENTITY } from "../data/systemIdentity";

const words=(value)=>String(value).split(" ").map((word,i)=><span key={i} className="boot-word" style={{"--word-index":i}}>{word}{" "}</span>);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function BootScreen({ onEnter, onStart }) {
  const cancelledRef = useRef(false);
  const startedRef = useRef(false);

  const [exiting,setExiting]=useState(false);
  const [startExiting,setStartExiting]=useState(false);
  const [started, setStarted] = useState(false);
  const [moduleProgress, setModuleProgress] = useState(BOOT_MODULES.map(() => 0));
  const [completedModules, setCompletedModules] = useState([]);
  const [currentModule, setCurrentModule] = useState(-1);
  const [systemReady, setSystemReady] = useState(false);
  const [showIdentity, setShowIdentity] = useState(false);

  useEffect(() => {
    cancelledRef.current=false;
    return () => {
      cancelledRef.current = true;
      audioEngine.stop();
    };
  }, []);

  const startSystem = () => {
    if (startedRef.current) return;

    // This click is the explicit browser gesture that unlocks audio.
    startedRef.current = true;
    onStart?.();
    audioEngine.unlock();
    setStartExiting(true);

    const boot = async () => {
      await audioEngine.playAndWait("/sounds/voice/archive-welcome.mp3");
      if (cancelledRef.current) return;
      await audioEngine.playAndWait("/sounds/voice/initializing-system.mp3");
      await wait(350);
      if (cancelledRef.current) return;

      for (let index = 0; index < BOOT_MODULES.length; index++) {
        if (cancelledRef.current) return;

        setCurrentModule(index);
        const startTime = performance.now();

        await new Promise((resolve) => {
          const animate = (now) => {
            if (cancelledRef.current) return resolve();

            const progress = Math.min(
              100,
              Math.round(((now - startTime) / BOOT_TIMING.moduleLoad) * 100)
            );

            setModuleProgress((previous) => {
              const next = [...previous];
              next[index] = progress;
              return next;
            });

            if (progress < 100) {
              requestAnimationFrame(animate);
            } else {
              resolve();
            }
          };

          requestAnimationFrame(animate);
        });

        if (cancelledRef.current) return;

        setCompletedModules((previous) => [...previous, index]);
        await audioEngine.playAndWait(BOOT_MODULES[index].voice);
        await wait(BOOT_TIMING.moduleGap);
      }

      setCurrentModule(-1);
      if (cancelledRef.current) return;

      await wait(700);
      if (cancelledRef.current) return;

      setSystemReady(true);
      await audioEngine.playAndWait("/sounds/voice/system-ready.mp3");
      await wait(700);
      if (cancelledRef.current) return;

      setShowIdentity(true);
    };

    setTimeout(()=>{setStarted(true);boot();},1500);
  };

  return (
    <main className={`boot-screen ${exiting?"boot-exiting":""} ${startExiting&&!started?"boot-launching":""} ${started?"boot-running":""}`}>
      <svg className="boot-cracks" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
        {BOOT_MODULES.map((module,index)=><g key={module.name} className={currentModule>=index||completedModules.includes(index)?"crack-hit":""} style={{"--crack-delay":index*.18+"s"}} transform={`translate(${index%2?760:240} ${220+index*100})`}>
          <path pathLength="1" d="M0 0 L-35 -22 -65 -18 -110 -65 -175 -82 M0 0 L30 -45 24 -80 80 -130 M0 0 L48 18 85 8 145 42 205 30 M0 0 L-18 40 -65 75 -58 120 M0 0 L20 28 60 55 105 110 M-65 -18 L-100 12 -145 5 M48 18 L70 48 85 80"/>
        </g>)}
      </svg>
      <section className="boot-panel">
        <div className="welcome-banner">{words("WELCOME TO")}</div>
        <header className="boot-header">
          <div className="boot-title">{SYSTEM_IDENTITY.name}</div>
          {started && <div className="boot-subtitle">{words("SYSTEM INITIALIZATION")}</div>}
        </header>

        {!started ? (
          <section className={`system-start ${startExiting?"start-exiting":""}`}>
            <div className="start-scan">
              <span className="start-scan-line" />
              <span className="start-core" />
            </div>

            <p className="start-description">
              {words("Initialize to explore the archive.")}
            </p>

            <button
              type="button"
              className="start-button"
              onClick={startSystem}
            >
              <span>{words("START SYSTEM")}</span>
              <span className="start-button-arrow">→</span>
            </button>

            <div className="start-hint">{words("TAP / CLICK TO INITIALIZE")}</div>
          </section>
        ) : (
          <>
            <section className="boot-modules">
              {BOOT_MODULES.map((module, index) => (
                <div className={`boot-flight ${currentModule>=index||completedModules.includes(index)?"landed":""}`} key={module.name} style={{"--flight-index":index,"--flight-x":index%2?"65vw":"-65vw"}}><BootModule
                  key={module.name}
                  module={module}
                  progress={moduleProgress[index]}
                  completed={completedModules.includes(index)}
                  active={currentModule === index}
                /></div>
              ))}
            </section>

            <section
              className={`ready-message ${systemReady ? "visible" : ""}`}
            >
              <div className="system-status">
                <span className="status-dot" />
                {words("SYSTEM READY")}
              </div>

              {showIdentity && (
                /*
                  <h1>{SYSTEM_IDENTITY.owner}</h1>
                  <p>{SYSTEM_IDENTITY.role}</p>*/
                  <div className="boot-identity">
                    <button
                    type="button"
                    className="enter-button"
                    onClick={()=>{if(exiting)return;setExiting(true);onEnter();}}
                  >
                    <span>{words("ENTER ARCHIVE")}</span>
                    <span className="start-button-arrow">→</span>
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        <footer className="system-version">
          {SYSTEM_IDENTITY.name} {SYSTEM_IDENTITY.version}
        </footer>
      </section>
    </main>
  );
}
