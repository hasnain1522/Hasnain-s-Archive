# Hasnain's Archive

> **Mohammed Hasnain — CSE AI/ML Student**  
> PERSONAL DIGITAL ARCHIVE

[Live Archive](https://hasnainos.onrender.com) · [Developer Guide](README2.0.md)

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![Archive checks](https://github.com/hasnain1522/Hasnain-s-Archive/actions/workflows/archive-checks.yml/badge.svg)

## About the Archive

Hasnain's Archive is my interactive personal portfolio, built as a cinematic digital archive rather than a conventional collection of static pages. It brings together my identity, technical projects, learning journey, experiments and future ambitions in a single command-center interface.

Inspired by futuristic cinematic HUDs and JARVIS-style interfaces, the experience combines responsive web engineering, procedural visual effects, metallic typography and synchronized audio. The archive is intended to evolve alongside my journey as a CSE AI/ML student.

## The experience

1. **Opening sequence** — a dark masonry wall is revealed by moving light while interface elements transition from monochrome to colour.
2. **System initialization** — START SYSTEM activates the boot soundtrack, voice announcements and sequential loading of Identity Core, Experience Matrix and Knowledge Engine.
3. **Interactive wall effects** — arriving interface elements generate localized stone fractures, dust and tiny falling fragments without removing whole bricks.
4. **Archive entry** — ENTER ARCHIVE extends existing cracks before releasing individual bricks outward from the damaged locations.
5. **Command Center** — a staggered cinematic reveal introduces my metallic signature, portrait and six navigable archive modules.

The visual effects are implemented with SVG, CSS and JavaScript rather than a full 3D physics engine or a prerecorded intro video.

## Explore the archive

| Module | Purpose |
| --- | --- |
| 01 · Identity | Personal profile, education, interests and development timeline |
| 02 · Projects | Project records, experiments, hackathon participation and technical details |
| 03 · Tech Core | Technologies and tools I am learning and using |
| 04 · Experience | Education, activities, practical exposure and technical experience |
| 05 · AI Lab | AI/ML, automation and experimental systems |
| 06 · Future Builds | Planned projects, ideas and future product directions |

The archive includes a shared metallic name treatment, responsive layouts, a looping boot soundtrack with crossfade, separate voice announcements, and a Command Center theme. Session-based navigation restores the selected module or project when the page is refreshed.

## Featured project — RFPulse

RFPulse explores an AI-powered, memory-driven request-for-proposal workflow:

**Read RFP → Recall Experience → Recommend → Draft → Record Outcome → Learn**

The project connects proposal requirements with relevant historical outcomes, identifies gaps and explores ways to improve future proposals. It was developed for the selection round of Devnovate × Hack With Hyderabad 3.0, associated with the Microsoft Hyderabad offline hackathon.

**Stack:** React, Vite, FastAPI, Groq, Hindsight and SQLite.

[Explore RFPulse](https://github.com/hasnain1522/RFPulse)

## Technology

| Layer | Implementation |
| --- | --- |
| Interface | React, JavaScript and Vite |
| Styling | Modular CSS, responsive layouts and CSS animations |
| Visual effects | SVG, procedural fractures and independently animated masonry elements |
| Audio | Web Audio API and HTML audio playback |
| Navigation | React state and sessionStorage |
| Quality checks | Node.js assertions, Oxlint and GitHub Actions |
| Hosting | Render static site |

This repository is a frontend application. Its portfolio content is maintained in source data files; it does not require its own backend, database or API credentials.

## Local development

Use Node.js 22.12+ and npm.

```bash
git clone https://github.com/hasnain1522/Hasnain-s-Archive.git
cd Hasnain-s-Archive
npm ci
npm run dev
```

Before publishing changes:

```bash
npm run check
npm run lint
npm run build
```

The production build is generated in `dist/`.

## Repository organization

The implementation separates portfolio data, React components, styling, audio and wall effects so that individual features can be maintained without rewriting the entire experience.

See **[README2.0.md — Developer Guide](README2.0.md)** for the full directory map, architecture, editing instructions, animation and audio contracts, testing procedures and deployment guidance.

## Project status

**Actively evolving.** The archive is a continuing record of my technical development. Automated checks cover repository structure, essential assets, linting and production builds; visual and audio behaviour also requires browser testing.

## Author

**Mohammed Hasnain**  
CSE AI/ML Student

[GitHub profile](https://github.com/hasnain1522) · [Visit Hasnain's Archive](https://hasnainos.onrender.com)
