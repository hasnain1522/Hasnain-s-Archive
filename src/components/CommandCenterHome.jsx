import MetallicName from "./MetallicName";
import { useEffect, useRef } from "react";
import { SYSTEM_IDENTITY } from "../data/systemIdentity";
import { COMMAND_MODULES } from "../data/commandModules";

export default function CommandCenterHome({ onOpen }) {
  const photo = useRef(null);
  const frame = useRef(0);
  const pointer = useRef(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const handlePhotoMove = (event) => {
    pointer.current = { x: event.clientX, y: event.clientY, target: event.currentTarget };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (!photo.current || !pointer.current) return;
      const { x, y, target } = pointer.current;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      photo.current.style.objectPosition = `${((x - rect.left) / rect.width) * 100}% ${((y - rect.top) / rect.height) * 100}%`;
    });
  };
  const resetPhotoFocus = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pointer.current = null;
    if (photo.current) photo.current.style.objectPosition = "50% 50%";
  };

  return (
    <main className="command-center">
      <div className="hud-corner hud-corner-tl" /><div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" /><div className="hud-corner hud-corner-br" />
      <header className="command-header">
        <div className="system-brand"><span className="system-name">{SYSTEM_IDENTITY.name}</span><span className="system-context">COMMAND CENTER</span><span className="system-version">{SYSTEM_IDENTITY.version}</span></div>
        <div className="system-context system-context-right">PERSONAL DIGITAL ARCHIVE</div>
      </header>
      <section className="command-hero">
        <div className="command-hero-content">
          <div className="hero-copy">
            <MetallicName name={SYSTEM_IDENTITY.owner} cinematic/>
            <div className="command-hero-photo-wrap">
              <div className="arc-ring arc-ring-one" /><div className="arc-ring arc-ring-two" />
              <div className="command-hero-photo" onMouseMove={handlePhotoMove} onMouseLeave={resetPhotoFocus}>
                <img ref={photo} src="/profile.jpeg" alt="Mohammed Hasnain" decoding="async" />
              </div>
              <span className="photo-tag">IDENTITY LOCKED</span>
            </div>
            <p className="hero-role">{SYSTEM_IDENTITY.role}</p>
            <p className="hero-description">A CSE AI/ML student learning, experimenting and building practical systems across AI, web development and software engineering.</p>
          </div>
        </div>
      </section>
      <section className="module-section">
        <div className="section-heading"><span>AVAILABLE MODULES</span><span>SELECT TO EXPLORE</span></div>
        <div className="module-grid">
          {COMMAND_MODULES.map(([id, name, description]) => (
            <button key={id} type="button" className="command-module" onClick={() => onOpen(id)}>
              <span className="module-number">{id}</span><span className="module-name">{name}</span>
              <span className="module-description">{description}</span><span className="module-arrow">↗</span><span className="module-scan" />
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
