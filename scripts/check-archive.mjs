import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BOOT_MODULES } from "../src/data/bootData.js";
import { COMMAND_MODULES } from "../src/data/commandModules.js";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const exists = path => existsSync(new URL("../" + path, import.meta.url));

assert.deepEqual(COMMAND_MODULES.map(module => module[0]), ["01", "02", "03", "04", "05", "06"]);
assert.deepEqual(BOOT_MODULES.map(module => module.name), ["Identity Core", "Experience Matrix", "Knowledge Engine"]);

for (const path of [
  "/sounds/voice/Intro.mp3", "/sounds/voice/main_theme.mp3",
  "/sounds/voice/archive-welcome.mp3", "/sounds/voice/initializing-system.mp3",
  "/sounds/voice/system-ready.mp3", "/profile.jpeg",
  ...BOOT_MODULES.map(module => module.voice),
]) {
  assert(exists("public" + path), "Missing asset: " + path);
}

const app = read("src/App.jsx");
assert(app.includes("app-transitions.css?raw") && app.includes("<style>{styles}</style>"));
for (const key of ["archive-page", "archive-module", "archive-project"]) {
  assert(app.includes(key), "Missing session key: " + key);
}
assert(read("src/components/BootWall.jsx").includes('event.animationName!=="bootLand"'));
assert(read("src/styles/app-transitions.css").includes("@keyframes bootLand"));
assert(read("src/effects/wall/collapse.js").includes("spreadFractures"));
assert(read("src/effects/wall/collapse.js").includes("bricks.sort((a,b)=>a.score-b.score)"));
assert(!read("src/styles/boot-wall.css").includes("animation:wallDrop"));

console.log("Archive structure, asset paths and animation hooks passed. Visual and audio behavior still require browser testing.");
