# Hasnain's Archive — Maintainer guide

This guide describes the current React/Vite implementation. The public project overview is in [README.md](README.md).

## Start locally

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

## Repository map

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
    modules/                Individual content pages
  effects/wall/
    fractures.js           Initial SVG cracks and extension on exit
    collapse.js            Brick release order, based on crack positions
  data/                     Portfolio content and boot configuration
  styles/                   CSS grouped by responsibility
public/                     Photos, icons, soundtrack and voice assets
scripts/                    Lightweight repository checks
```

## Editing map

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

## Behavior contracts — preserve during refactors

- Fresh session opens the start screen. Opening elements reveal monochrome to colour.
- START SYSTEM keeps the title in place and starts the intro soundtrack and boot sequence.
- Boot modules land using the `bootLand` animation. The wall listens for its animationend event on elements marked `data-impact`; changing either name or attribute breaks the impact hookup.
- At each impact, masonry stays intact; localized cracks, dust and tiny chips appear. Full bricks only fall during the exit.
- SYSTEM READY and ENTER ARCHIVE use the same depth entrance, and must not overlap at small sizes.
- ENTER ARCHIVE extends existing crack paths, then releases individual bricks according to their distance from damage. The application waits 3150 ms before mounting the Command Center. Coordinate this delay with the wall CSS and collapse JS if editing the exit.
- Intro.mp3 is preloaded and decoded; its source-specific loop points must be reviewed if that file is replaced. The main theme is separate, plays once, and its reveal duration leaves a two-second tail.
- Refresh restores the current page/module/project using sessionStorage. Keep the existing keys: `archive-page`, `archive-module`, `archive-project`. Home refresh uses the gesture prompt for audio.
- Preserve the shared metallic SVG name, light sweep, all six modules, and responsive layouts.

## CSS cascade

`app-transitions.css` is loaded with Vite's `?raw` import and inserted via the existing runtime style element in App. This deliberately preserves the original stylesheet order. Do not move it into a normal CSS import without comparing the computed styles. Older base styles contain intentional fallback/override rules; do not delete them merely because a selector repeats.

## Assets and reserved content

Keep the original audio files and both photos. `reservedBootModules.js` explicitly retains AI Core and Project Database for possible future activation; their voice assets are intentional. Other currently unreferenced public files may be historical or reserved, so this maintenance pass does not delete them.

## Before deploying

1. Run `npm ci`, `npm run check`, `npm run lint` and `npm run build`.
2. Test a fresh private browser session, desktop and phone, including the full boot/exit flow.
3. Confirm the cracks expand and collapse originates at the cracks, not the bottom.
4. Listen through several Intro.mp3 loop boundaries and confirm voice and soundtrack coexist.
5. Confirm the theme and monochrome reveal, both metallic name displays, six module pages, project details, refresh/back behavior and one normal page scrollbar.
6. Check reduced-motion and unavailable audio behavior. Inspect browser console errors.
7. Merge only after visual comparison with the existing main deployment. If needed, revert the merge commit rather than rewriting history.

## Maintenance policy

Keep changes small, avoid new animation libraries for cosmetic fixes, preserve public paths, and separate content changes from presentation changes. Do not remove a feature or asset merely because it is not obvious in a screenshot.
