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
const NAME_START_MS = 1661.3;
const PRE_NAME_PACE = 0.45;
const THEME_LEAD_MS = 180;

// Reuse one preloaded media element, including across the silent unlock.
function getTheme(ref) {
  if (!ref.current) {
    ref.current = new Audio(THEME_PATH);
    ref.current.preload = "auto";
    ref.current.volume = 0.8;
    ref.current.loop = false;
  }
  return ref.current;
}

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
  const handoverStarted = useRef(false);
  const [entered, setEntered] = useState(resume);
  const [arriving, setArriving] = useState(false);
  const [fromBoot, setFromBoot] = useState(false);
  const [awaiting, setAwaiting] = useState(resumeHome);
  const [duration, setDuration] = useState(DEFAULT_REVEAL_MS);
  const [preludeDuration, setPreludeDuration] = useState(DEFAULT_REVEAL_MS - WALL_EXIT_MS);
  const { startMusic, stopMusic } = useBootMusic(entered);

  useEffect(() => {
    // Load the theme during the introduction rather than at the handover.
    if (!entered || awaiting) getTheme(theme);
  }, [entered, awaiting]);

  // Home refresh retains its original gesture and soundtrack behavior.
  const playTheme = () => {
    if (pending.current) return;
    pending.current = true;
    const audio = getTheme(theme);
    audio.muted = false;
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

  // The ENTER ARCHIVE gesture primes the same media element silently.
  // Intro remains audible until the pre-signature cue.
  const primeTheme = () => {
    const audio = getTheme(theme);
    audio.muted = true;
    audio.play().then(() => {
      if (!handoverStarted.current) {
        audio.pause();
        audio.currentTime = 0;
      }
    }).catch(error => {
      console.warn("Theme priming unavailable", error);
    });
  };

  useEffect(() => {
    if (!entered || !fromBoot || !arriving) return;
    const nameStart = NAME_START_MS * PRE_NAME_PACE * preludeDuration / DEFAULT_REVEAL_MS;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0 : Math.max(0, nameStart - THEME_LEAD_MS);
    const timer = setTimeout(() => {
      if (handoverStarted.current) return;
      handoverStarted.current = true;
      const audio = getTheme(theme);
      audio.currentTime = 0;
      audio.muted = false;
      // Existing intro gain ramps down over 140 ms; the theme starts from zero.
      stopMusic();
      audio.play().catch(error => console.error("Archive soundtrack playback failed", error));
    }, delay);
    return () => clearTimeout(timer);
  // stopMusic uses stable refs; avoid restarting the cue on unrelated renders.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, fromBoot, arriving, preludeDuration]);

  useEffect(() => {
    if (!arriving || !entered) return;
    const timer = setTimeout(() => setArriving(false), duration);
    return () => clearTimeout(timer);
  }, [arriving, duration, entered]);

  const enterSystem = () => {
    setFromBoot(true);
    primeTheme();
    // Keep the intro running during fracture growth and the brick-by-brick collapse to finish.
    setTimeout(() => {
      try {
        sessionStorage.setItem("archive-page", "archive");
        sessionStorage.removeItem("archive-module");
        sessionStorage.removeItem("archive-project");
      } catch {
        // The archive still works when browser storage is disabled.
      }
      window.scrollTo(0, 0);
      const audio = getTheme(theme);
      const themeBudget = Number.isFinite(audio.duration)
        ? Math.max(250, (audio.duration - THEME_TAIL_SECONDS) * 1000)
        : DEFAULT_REVEAL_MS;
      // Preserve the previous click-to-name pacing. Scale the later reveal to
      // the full theme, which now starts just before the signature.
      const prelude = Math.max(250, themeBudget - WALL_EXIT_MS);
      const nameStart = NAME_START_MS * PRE_NAME_PACE * prelude / DEFAULT_REVEAL_MS;
      const cueDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0 : Math.max(0, nameStart - THEME_LEAD_MS);
      setPreludeDuration(prelude);
      setDuration(themeBudget + cueDelay);
      setArriving(true);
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
            style={{ visibility: awaiting ? "hidden" : undefined, "--archive-scale": duration / DEFAULT_REVEAL_MS, "--pre-name-pace": fromBoot ? PRE_NAME_PACE * preludeDuration / Math.max(250, duration) : 1 }}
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
