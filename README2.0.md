# Hasnain's Archive — Developer Guide 2.0

**Technical documentation for developers, contributors and future maintainers.**

[Project overview](README.md) · [Live application](https://hasnainos.onrender.com)

This guide explains the existing React/Vite implementation, where each feature lives, and how to extend the archive without changing its established cinematic experience. The documentation edition is 2.0; the application version is maintained separately in `src/data/systemIdentity.js`.

## 1. Development environment

The archive is a client-side React application using Vite, JavaScript ES modules, CSS, SVG, Web Audio and browser session storage. There is no application backend or database to configure.

Clone the repository before following the commands below:

```bash
git clone https://github.com/hasnain1522/Hasnain-s-Archive.git
cd Hasnain-s-Archive
```

### Install, run and validate

Use Node.js 22.12+ (or a compatible newer LTS) and npm.

```bash
npm ci
npm run dev
npm run lint
npm run check
npm run build
npm run preview
```

The production output is `dist/`. Render deploys the `main` branch. No server or database is required for the archive itself.

## 2. Repository map

```text
src/
  main.jsx                  React entry; imports foundational CSS
  App.jsx                   Boot/archive state, main theme, refresh gate
  audio/
    AudioEngine.js          Voice announcements (one at a time)
    useBootMusic.js         Intro preload, decoded loop, crossfade and stop
  components/
    BootScreen.jsx          Startup state machine and progress
    BootModule.jsx          Individual progress indicator
    bootWords.jsx           Shared animated word spans
    BootWall.jsx            Wall rendering, text impact listener, dust and chips
    MetallicName.jsx        Shared SVG signature for both name displays
    CommandCenter.jsx       Six-module navigation and session restoration
    CommandCenterHome.jsx   Archive home, portrait, module cards
    ErrorBoundary.jsx       React failure fallback
    modules/
      IdentityCore.jsx      Profile and education
      Projects.jsx          Project records and detailed views
      TechCore.jsx          Technical skills and learning
      Experience.jsx        Experience timeline
      AiLab.jsx             AI and automation experiments
      FutureBuilds.jsx      Roadmap and concepts
  effects/wall/
    fractures.js           Initial SVG cracks and extension on exit
    collapse.js            Brick release order, based on crack positions
  data/
    systemIdentity.js       Shared archive identity
    bootData.js             Active boot sequence and timing
    reservedBootModules.js  Modules retained for possible future use
    commandModules.js       Home module metadata
    identityData.js         Personal profile data
    projectData.js          Projects and hackathon records
    techCoreData.js         Technical content
    experienceData.js       Experience records
    aiLabData.js            AI experiments
    futureBuildsData.js     Planned builds
  styles/                   Base, component and transition CSS
public/                     Photos, icons, soundtrack and voice assets
scripts/check-archive.mjs    Lightweight repository checks
.github/workflows/          Continuous integration
README.md                   Public project overview
README2.0.md                This developer guide
package.json                Dependencies and npm commands
vite.config.js              Build configuration
```

## 3. Application flow

```mermaid
flowchart TD
    A[main.jsx] --> B[App.jsx]
    B --> C{Session already entered?}
    C -->|No| D[BootScreen]
    D --> E[START SYSTEM]
    E --> F[Sequential boot modules and voice]
    F --> G[SYSTEM READY / ENTER ARCHIVE]
    G --> H[Fracture growth and brick collapse]
    H --> I[CommandCenter]
    C -->|Yes| I
    I --> J[CommandCenterHome]
    J --> K[Six content modules]
    K --> J
    K --> L[Project record if Projects selected]
    L --> K
```

`App.jsx` controls the boot-to-archive transition, soundtrack handoff, and refresh gate. `BootScreen.jsx` owns initialization state; `BootWall.jsx` reacts to completed landing animations. `CommandCenter.jsx` maps module IDs to their components and retains the home view while a module is open.

## 4. Editing map

| Change | Primary source |
|---|---|
| Archive title, name, role, version | `src/data/systemIdentity.js` |
| Education, interests, profile | `src/data/identityData.js` |
| Project descriptions and evidence | `src/data/projectData.js` |
| Experience / tech / AI / future builds | corresponding files under `src/data/` |
| Command Center card labels | `src/data/commandModules.js` |
| Boot module labels, load and gap timings | `src/data/bootData.js` |
| Boot sequence, announcement order | `src/components/BootScreen.jsx` |
| Boot visual layout | `src/styles/boot.css` |
| Opening, departure, landing, reveal animations | `src/styles/app-transitions.css` |
| Wall texture, lighting, dust, debris, exit keyframes | `src/styles/boot-wall.css` |
| Initial wall cracks and their growth | `src/effects/wall/fractures.js` |
| Brick collapse timing and release order | `src/effects/wall/collapse.js` |
| Intro soundtrack | `src/audio/useBootMusic.js` |
| Main soundtrack and overall transition time | `src/App.jsx` |
| Voice playback | `src/audio/AudioEngine.js` |
| Both metallic name displays | `src/components/MetallicName.jsx`, `src/styles/metallic-name.css` |
| Home layout | `src/components/CommandCenterHome.jsx`, `src/styles/command-center.css` |
| Module layout | corresponding JSX and CSS files |
| Navigation / refresh | `src/App.jsx`, `src/components/CommandCenter.jsx`, `src/components/modules/Projects.jsx` |

Module components 03–06 share `system-module.css`. Keep their dedicated styles separate.

## 5. Behavior contracts — preserve during refactors

- Fresh session opens the start screen. Opening elements reveal monochrome to colour.
- START SYSTEM keeps the title in place and starts the intro soundtrack and boot sequence.
- Boot modules land using the `bootLand` animation. The wall listens for its animationend event on elements marked `data-impact`; changing either name or attribute breaks the impact hookup.
- At each impact, masonry stays intact; localized cracks, dust and tiny chips appear. Full bricks only fall during the exit.
- SYSTEM READY and ENTER ARCHIVE use the same depth entrance, and must not overlap at small sizes.
- ENTER ARCHIVE extends existing crack paths, then releases individual bricks according to their distance from damage. The application waits 2400 ms before mounting the Command Center. Coordinate this delay with the wall CSS and collapse JS if editing the exit.
- Intro.mp3 is preloaded and decoded; its source-specific loop points must be reviewed if that file is replaced. The main theme is separate, plays once, and its reveal duration leaves a two-second tail.
- Refresh restores the current page/module/project using sessionStorage. Keep the existing keys: `archive-page`, `archive-module`, `archive-project`. Home refresh uses the gesture prompt for audio.
- Preserve the shared metallic SVG name, light sweep, all six modules, and responsive layouts.

## 6. Animation and audio implementation

### Boot timing and effects

| Setting | Current value | Location |
| --- | --- | --- |
| Module load | 1800 ms | `bootData.js` |
| Module gap | 450 ms | `bootData.js` |
| Wall exit window | 2400 ms | `App.jsx` |
| First brick release | 0.585 s (0.78 × 0.75) | `collapse.js` |
| Additional release stagger | 0.9375 s (1.25 × 0.75) | `collapse.js` |
| Individual brick animation | 0.5775–0.69 s | `collapse.js` |
| Default reveal reference duration | 19936 ms | `App.jsx` |
| Main theme tail target | 2 s | `App.jsx` |

Wall damage is generated procedurally as SVG geometry. During initialization the masonry is a static texture; individual brick elements are constructed only during exit. Existing fractures are sampled in screen coordinates, and the release order is sorted by distance from fracture geometry and impact origins. Preserve this ordering rather than reinstating a full-wall slide or bottom-first collapse.

CSS keyframes provide the visual movement. Keep DOM measurement and brick construction bounded to impact/exit events rather than introducing continuous layout reads.

The ENTER ARCHIVE path applies a 0.75 wall exit timing multiplier and a 0.45 pre-name reveal multiplier. The latter affects the background, header and name start delay only; the signature motion and subsequent reveal keyframes retain their original durations relative to the soundtrack scale. Refresh keeps the original pre-name pacing.

### Audio streams

| Stream | Source | Controller |
| --- | --- | --- |
| Boot soundtrack | `public/sounds/voice/Intro.mp3` | `useBootMusic.js` |
| Voice announcements | `public/sounds/voice/` | `AudioEngine.js` and `BootScreen.jsx` |
| Main soundtrack | `public/sounds/voice/main_theme.mp3` | `App.jsx` |

The boot hook preloads the track, decodes it, and constructs a repeating buffer using a 0.75 s starting position, 8.76 s loop length and 0.35 s crossfade. It falls back to HTML audio looping if Web Audio is unavailable. These values are specific to the current MP3. Do not copy them blindly to a replacement soundtrack.

Keep playback initiated by an explicit user gesture. ENTER ARCHIVE silently primes the preloaded main theme but leaves Intro.mp3 audible during wall collapse and the background/header reveal. App schedules the handover 180 ms before the first signature animation begins, using the same prelude timing calculation as the CSS. The existing intro fade-out overlaps the theme start. The subsequent reveal duration is calculated against the new soundtrack start to retain the two-second tail target. Refresh retains its original gesture behavior. If the browser rejects delayed playback, the visual archive still opens. Voice announcements use their own audio controller.

### Navigation persistence

| sessionStorage key | Purpose |
| --- | --- |
| `archive-page` | Marks the entered archive |
| `archive-module` | Remembers the selected module |
| `archive-project` | Remembers the selected project or hackathon record |

These values are session-scoped, not database records or user accounts. A fresh private browser session is useful for testing the entire introduction again.

## 7. CSS cascade

`app-transitions.css` is loaded with Vite's `?raw` import and inserted via the existing runtime style element in App. This deliberately preserves the original stylesheet order. Do not move it into a normal CSS import without comparing the computed styles. Older base styles contain intentional fallback/override rules; do not delete them merely because a selector repeats.

## 8. Assets and reserved content

Keep the original audio files and both photos. `reservedBootModules.js` explicitly retains AI Core and Project Database for possible future activation; their voice assets are intentional. Other currently unreferenced public files may be historical or reserved, so this maintenance pass does not delete them.

## 9. Common maintenance tasks

**Update portfolio content:** locate the matching file in `src/data/`. Preserve existing record IDs, object fields and exports so navigation and rendering continue to work.

**Add a project:** inspect the existing `PROJECTS` or `HACKATHONS` records in `projectData.js`, follow their shape, assign a unique ID, and test the list and detailed view. Optional sections are rendered by `Projects.jsx`.

**Update an animation:** identify the owning CSS file and its event listener or JavaScript timing dependency. Test both the initial screen and the exit; do not adjust the audio or name effects as an incidental change.

**Modify boot modules:** update `BOOT_MODULES` and the appropriate voice asset. Intentional changes to module names or counts also require updating the corresponding assertions in `scripts/check-archive.mjs`.

**Edit the signature:** change the shared `MetallicName.jsx` and its stylesheet rather than introducing a second copy. Test the Command Center reveal and the Identity module light sweep independently.

## 10. Testing and deployment

`npm run check` checks expected module IDs, boot labels, key asset paths, session keys and animation wiring. `npm run lint` performs static linting using Oxlint. `npm run build` produces the Vite production bundle. The GitHub Actions workflow executes installation, these checks and the build on pull requests and configured pushes.

These checks do not establish visual equivalence, frame rate or audible loop quality. Use the manual checks below before merging a visual change.

### Before deploying

1. Run `npm ci`, `npm run check`, `npm run lint` and `npm run build`.
2. Test a fresh private browser session, desktop and phone, including the full boot/exit flow.
3. Confirm the cracks expand and collapse originates at the cracks, not the bottom.
4. Listen through several Intro.mp3 loop boundaries and confirm voice and soundtrack coexist.
5. Confirm the theme and monochrome reveal, both metallic name displays, six module pages, project details, refresh/back behavior and one normal page scrollbar.
6. Check reduced-motion and unavailable audio behavior. Inspect browser console errors.
7. Merge only after visual comparison with the existing main deployment. If needed, revert the merge commit rather than rewriting history.

### Troubleshooting

| Symptom | Inspect first |
| --- | --- |
| Boot text does not create a crack | `bootLand`, `data-impact`, and the animationend listener |
| Wall moves as one surface | `collapse.js` and `boot-wall.css`; do not reintroduce a parent-wall drop |
| Boot music restarts audibly | Source asset, Web Audio fallback and loop points |
| Intro does not replay on refresh | Session storage and the home refresh gesture |
| Incorrect module/project after refresh | Stored IDs and the corresponding data records |
| Visual styling unexpectedly changes | CSS order and the runtime transition stylesheet |
| Render build fails | GitHub Actions and Render build logs; run `npm ci` and `npm run build` locally |

For deployment, the configured Render static site builds the repository and serves `dist/`. Keep the lockfile synchronized if dependencies change. Check the actual Render deployment status after a merge.

## 11. Maintenance policy

Keep changes small, avoid new animation libraries for cosmetic fixes, preserve public paths, and separate content changes from presentation changes. Do not remove a feature or asset merely because it is not obvious in a screenshot.
