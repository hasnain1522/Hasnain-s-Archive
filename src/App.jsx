import { useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import CommandCenter from "./components/CommandCenter";
import ErrorBoundary from "./components/ErrorBoundary";
import { useBootMusic } from "./audio/useBootMusic";

// Keep these rules in a runtime style element, after the imported base CSS.
// Moving them to a normal CSS import could change the established cascade.
import styles from "./styles/app-transitions.css?raw";

const DEFAULT_REVEAL_MS = 19936;
// Accelerate only the transition triggered by ENTER ARCHIVE.
const WALL_EXIT_MS = 2400;
const THEME_TAIL_SECONDS = 2;
const THEME_PATH = "/sounds/voice/main_theme.mp3";

function resume() {
  try {
    return sessionStorage.getItem("archive-page") === "archive";
  } catch {
    return false;
  }
}

function resumeHome() {
  try {
    return resume() && !sessionStorage.getItem("archive-module");
  } catch {
    return false;
  }
}

export default function App() {
  const theme = useRef(null);
  const pending = useRef(false);
  const [entered, setEntered] = useState(resume);
  const [arriving, setArriving] = useState(false);
  const [fromBoot, setFromBoot] = useState(false);
  const [awaiting, setAwaiting] = useState(resumeHome);
  const [duration, setDuration] = useState(DEFAULT_REVEAL_MS);
  const { startMusic, stopMusic } = useBootMusic(entered);

  // The click/tap gesture unlocks playback, including on a home-page refresh.
  const playTheme = () => {
    if (pending.current) return;
    pending.current = true;
    if (!theme.current) {
      theme.current = new Audio(THEME_PATH);
      theme.current.volume = 0.8;
      theme.current.loop = false;
    }
    const audio = theme.current;
    audio.play().then(() => {
      if (Number.isFinite(audio.duration)) {
        setDuration(Math.max(0, (audio.duration - THEME_TAIL_SECONDS) * 1000));
      }
      setAwaiting(false);
      setArriving(true);
    }).catch(error => {
      console.error("Archive soundtrack playback failed", error);
      setAwaiting(false);
      setArriving(true);
    }).finally(() => {
      pending.current = false;
    });
  };

  useEffect(() => {
    if (!arriving || !entered) return;
    const timer = setTimeout(() => setArriving(false), duration);
    return () => clearTimeout(timer);
  }, [arriving, duration, entered]);

  const enterSystem = () => {
    setFromBoot(true);
    stopMusic();
    playTheme();
    // Wait for fracture growth and the brick-by-brick collapse to finish.
    setTimeout(() => {
      try {
        sessionStorage.setItem("archive-page", "archive");
        sessionStorage.removeItem("archive-module");
        sessionStorage.removeItem("archive-project");
      } catch {
        // The archive still works when browser storage is disabled.
      }
      window.scrollTo(0, 0);
      const audio = theme.current;
      if (audio && !audio.paused && Number.isFinite(audio.duration)) {
        setDuration(Math.max(250, (audio.duration - audio.currentTime - THEME_TAIL_SECONDS) * 1000));
      }
      setEntered(true);
      setAwaiting(false);
    }, WALL_EXIT_MS);
  };

  return (
    <ErrorBoundary>
      <style>{styles}</style>
      {entered ? (
        <>
          <div
            inert={awaiting ? true : undefined}
            style={{ visibility: awaiting ? "hidden" : undefined, "--archive-scale": duration / DEFAULT_REVEAL_MS, "--pre-name-pace": fromBoot ? 0.45 : 1 }}
            className={arriving ? "archive-arriving" : undefined}
          >
            <CommandCenter />
          </div>
          {awaiting && (
            <button type="button" onClick={playTheme} className="archive-resume">
              <span className="resume-touch">TAP ANYWHERE TO RESUME</span>
              <span className="resume-click">CLICK ANYWHERE TO RESUME</span>
            </button>
          )}
        </>
      ) : (
        <BootScreen onEnter={enterSystem} onStart={startMusic} />
      )}
    </ErrorBoundary>
  );
}
