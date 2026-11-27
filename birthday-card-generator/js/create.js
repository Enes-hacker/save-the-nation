import { THEMES, THEME_ORDER, LIMITS, getTheme, photoUrl } from "./data.js";
import { applyTheme, buildThemeNav, storedTheme } from "./common.js";
import { mountCard } from "./card.js";
import { buildShareUrl, normalizeCard, isThemeId } from "./share.js";

const $ = (s) => document.querySelector(s);
const form = $("#card-form");
const nameI = $("#name"), fromI = $("#from"), ageI = $("#age"), msgI = $("#msg");
const designsEl = $("#designs");

const params = new URLSearchParams(location.search);
const startTheme = [params.get("theme"), storedTheme()].find(isThemeId) || THEME_ORDER[0];

const state = {
  t: startTheme,
  d: params.get("design") || getTheme(startTheme).designs[0].id,
  // remember the chosen design per environment
  picks: {},
};

// Pre-fill when coming back via "Edit this card"
for (const [k, input] of [["n", nameI], ["f", fromI], ["a", ageI], ["m", msgI]]) {
  if (params.get(k)) input.value = params.get(k);
}
if (params.get("f") || params.get("m") || params.get("a")) $(".extras").open = true;

const card = () =>
  normalizeCard({ t: state.t, d: state.d, n: nameI.value, f: fromI.value, a: ageI.value, m: msgI.value });

const preview = mountCard($("#preview"), card(), { animate: true });

function renderDesigns() {
  const theme = getTheme(state.t);
  designsEl.replaceChildren(
    ...theme.designs.map((d, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "design";
      b.setAttribute("role", "radio");
      b.dataset.id = d.id;
      b.setAttribute("aria-checked", String(d.id === state.d));
      b.tabIndex = d.id === state.d ? 0 : -1;
      const img = document.createElement("img");
      img.src = photoUrl(d, 480);
      img.alt = "";
      img.loading = i > 3 ? "lazy" : "eager";
      img.referrerPolicy = "no-referrer";
      const cap = document.createElement("span");
      cap.className = "design__name";
      cap.textContent = d.name;
      const tick = document.createElement("span");
      tick.className = "design__tick";
      tick.setAttribute("aria-hidden", "true");
      tick.textContent = "✓";
      b.append(img, cap, tick);
      b.addEventListener("click", () => pickDesign(d.id));
      return b;
    })
  );
}

function pickDesign(id, focus = false) {
  state.d = id;
  state.picks[state.t] = id;
  designsEl.querySelectorAll(".design").forEach((b) => {
    const on = b.dataset.id === id;
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  refresh();
}

// Arrow-key navigation for the radiogroup
designsEl.addEventListener("keydown", (e) => {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  if (!(e.key in keys)) return;
  e.preventDefault();
  const list = getTheme(state.t).designs;
  const i = list.findIndex((d) => d.id === state.d);
  pickDesign(list[(i + keys[e.key] + list.length) % list.length].id, true);
});

function setTheme(id) {
  state.t = id;
  const theme = applyTheme(id);
  state.d = state.picks[id] || theme.designs[0].id;
  $("[data-tagline]").textContent = theme.tagline;
  const url = new URL(location.href);
  url.searchParams.set("theme", id);
  history.replaceState(null, "", url);
  renderDesigns();
  refresh();
}

function counter(input, out, max) {
  out.textContent = `${input.value.length}/${max}`;
  out.classList.toggle("near", input.value.length > max * 0.85);
}

function refresh() {
  const c = card();
  preview.update(c);
  document.querySelector("[data-echo]").textContent = c.n || "Friend";
  counter(nameI, $("#name-count"), LIMITS.name);
  counter(msgI, $("#msg-count"), LIMITS.msg);
}

form.addEventListener("input", (e) => {
  if (e.target === nameI && nameI.value.trim()) showError(false);
  refresh();
});

function showError(on) {
  $("#name-err").hidden = !on;
  nameI.setAttribute("aria-invalid", String(on));
  nameI.closest(".field").classList.toggle("has-error", on);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = card();
  if (!c.n) {
    showError(true);
    nameI.focus();
    return;
  }
  const btn = form.querySelector(".btn--primary");
  btn.classList.add("is-busy");
  btn.disabled = true;
  location.href = buildShareUrl(c, { fresh: true });
});

$("#surprise").addEventListener("click", () => {
  const t = THEME_ORDER[(Math.random() * THEME_ORDER.length) | 0];
  const ds = THEMES[t].designs;
  state.picks[t] = ds[(Math.random() * ds.length) | 0].id;
  setTheme(t);
});

buildThemeNav(setTheme);
// honour ?design= on first load
if (params.get("design")) state.picks[startTheme] = params.get("design");
setTheme(startTheme);

// Warm the browser cache with full-size photos for the active environment
(window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => getTheme(state.t).designs.forEach((d) => (new Image().src = photoUrl(d, 1400))));
