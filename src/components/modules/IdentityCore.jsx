import MetallicName from "../MetallicName";
import { SYSTEM_IDENTITY } from "../../data/systemIdentity";
import { IDENTITY_FOCUS, PERSONAL_INFO, HOBBIES, EDUCATION, IDENTITY_TIMELINE } from "../../data/identityData";
import "../../styles/identity-core.css";

export default function IdentityCore({ onBack }) {
  // Keep module entry side-effect free; CommandCenter handles scroll restoration.
  return <main className="identity-core">
    <header className="identity-header">
    <button type="button" className="back-button" onClick={onBack}>← COMMAND CENTER</button>
    </header>
    <section className="identity-hero"><span className="identity-index">01 / IDENTITY CORE</span>
      <div className="identity-hero-content">
      <div className="identity-hero-info"><MetallicName name={SYSTEM_IDENTITY.owner}/>
        <p className="identity-role">{SYSTEM_IDENTITY.role}</p>
        <div className="identity-personal-info"><div><span>TRAITS</span><strong>{PERSONAL_INFO.Traits}</strong></div></div></div>
        <div className="identity-hero-photo"><img src="/profile.jpeg" alt="Mohammed Hasnain"/></div></div>
      <p className="identity-intro">A B.Tech CSE (Artificial Intelligence & Machine Learning) student, learning, experimenting, and building practical projects.</p></section>
      <section className="identity-grid"><article className="identity-card identity-profile"><span className="card-label">PROFILE</span>
        <h2>Building the skillset.<br/>Building the systems.</h2>
        <p>Currently pursuing B.Tech in Computer Science Engineering with Artificial Intelligence & Machine Learning, while developing practical experience through projects, experimentation and real-world exposure.</p></article>
        <article className="identity-card"><span className="card-label">EDUCATION</span><h2>B.Tech CSE (AI/ML)</h2>
          <p>Artificial Intelligence & Machine Learning</p><span className="card-meta">SHADAN COLLEGE OF ENGINEERING & TECHNOLOGY</span></article>
        <article className="identity-card"><span className="card-label">CURRENT MODE</span><h2>LEARNING IMPLEMENTING</h2>
          <p>Learning → Building → Experimenting → Improving</p></article></section>
      <section className="focus-section"><div className="section-label">TECHNICAL FOCUS</div>
        <div className="focus-grid">{IDENTITY_FOCUS.map((area)=><div className="focus-item" key={area}>{area}</div>)}</div></section>
      <section className="timeline-section"><div className="section-label">DEVELOPMENT TIMELINE</div>
        <div className="timeline">{IDENTITY_TIMELINE.map((item)=><article className="timeline-item" key={`${item.year}-${item.title}`}>
          <div className="timeline-year">{item.year}</div>
          <div className="timeline-marker"/><div className="timeline-content">
            <h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div></section>
      <section className="education-section"><div className="section-label">EDUCATION TIMELINE</div>
        <div className="education-timeline">{EDUCATION.map((item)=><article className="education-item" key={`${item.year}-${item.level}`}>
          <div className="education-year">{item.year}</div>
          <div className="education-marker"/><div className="education-content"><span className="education-level">{item.level}</span>
            <h3>{item.institution}</h3>
            <p>{item.result}</p></div></article>)}</div></section>
      <section className="hobbies-section"><div className="section-label">HOBBIES & INTERESTS</div>
        <div className="hobbies-grid">{HOBBIES.map((hobby)=>
    <div className="hobby-item" key={hobby}>{hobby}</div>)}</div></section>
      <footer className="identity-footer"><span className="archive-signature">Hasnain&apos;s Archive</span>
        <button type="button" className="back-button" onClick={onBack}>RETURN TO COMMAND CENTER</button></footer></main>;
}
