import { THEMES, THEME_ORDER, DEFAULT_THEME } from "./data.js";
import { FX } from "./fx.js";

const STORE_KEY = "bcg.theme";

export function storedTheme() {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

let bgFx = null;

/** Apply a theme to the whole page chrome (colors, fonts, background FX, brand). */
export function applyTheme(id) {
  const theme = THEMES[id] || THEMES[DEFAULT_THEME];
  document.documentElement.dataset.theme = theme.id;
  try {
    localStorage.setItem(STORE_KEY, theme.id);
  } catch {}
  const brand = document.querySelector("[data-brand]");
  if (brand) brand.textContent = theme.brand;
  const badge = document.querySelector("[data-brand-badge]");
  if (badge) badge.textContent = theme.badge;
  document.querySelectorAll("[data-theme-tab]").forEach((b) => {
    const on = b.dataset.themeTab === theme.id;
    b.setAttribute("aria-pressed", String(on));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#000";

  const bg = document.getElementById("bg-fx");
  if (bg) {
    if (!bgFx) bgFx = new FX(bg, theme.fx);
    else bgFx.setMode(theme.fx);
    bgFx.play();
  }
  return theme;
}

/** Build the environment switcher in the header. */
export function buildThemeNav(onPick) {
  const nav = document.querySelector("[data-theme-nav]");
  if (!nav) return;
  nav.replaceChildren(
    ...THEME_ORDER.map((id) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.dataset.themeTab = id;
      b.textContent = THEMES[id].label;
      b.addEventListener("click", () => onPick(id));
      return b;
    })
  );
}

/* ---------- Toast ---------- */
let toastTimer;
export function toast(text) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ---------- Birthday tune (public-domain melody), themed synth ---------- */
const NOTES = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
const TUNE = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
  ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2.5],
];
const VOICE = {
  vice: { type: "sawtooth", tempo: 0.34, cutoff: 2400, detune: 9, delay: 0.28 },
  matrix: { type: "square", tempo: 0.3, cutoff: 1800, detune: 0, delay: 0.18, octave: 0.5 },
  pana: { type: "triangle", tempo: 0.42, cutoff: 3200, detune: 4, delay: 0.12, vibrato: 6 },
  party: { type: "triangle", tempo: 0.32, cutoff: 5000, detune: 3, delay: 0.2 },
  cyber: { type: "sawtooth", tempo: 0.3, cutoff: 1400, detune: 14, delay: 0.32, octave: 0.5 },
};

let audio = null;
export function playTune(themeId) {
  stopTune();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ac = new AC();
  const v = VOICE[themeId] || VOICE.party;
  const master = ac.createGain();
  master.gain.value = 0.16;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = v.cutoff;
  const delay = ac.createDelay();
  delay.delayTime.value = v.delay;
  const fb = ac.createGain();
  fb.gain.value = 0.28;
  filter.connect(master);
  filter.connect(delay);
  delay.connect(fb);
  fb.connect(delay);
  delay.connect(master);
  master.connect(ac.destination);

  let t = ac.currentTime + 0.1;
  for (const [n, beats] of TUNE) {
    const dur = beats * v.tempo;
    for (const dt of v.detune ? [-v.detune, v.detune] : [0]) {
      const o = ac.createOscillator();
      o.type = v.type;
      o.frequency.value = NOTES[n] * (v.octave || 1);
      o.detune.value = dt;
      if (v.vibrato) {
        const lfo = ac.createOscillator();
        const lg = ac.createGain();
        lfo.frequency.value = v.vibrato;
        lg.gain.value = 4;
        lfo.connect(lg);
        lg.connect(o.frequency);
        lfo.start(t);
        lfo.stop(t + dur);
      }
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
      o.connect(g);
      g.connect(filter);
      o.start(t);
      o.stop(t + dur);
    }
    t += dur;
  }
  audio = { ac, end: t };
  return audio;
}

export function stopTune() {
  if (audio) {
    audio.ac.close().catch(() => {});
    audio = null;
  }
}

export function isPlaying() {
  return !!audio && audio.ac.currentTime < audio.end;
}
