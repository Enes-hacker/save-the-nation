import { THEMES, LIMITS, getTheme, getDesign } from "./data.js";

const clean = (s, max) =>
  String(s ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** Normalise raw card data into a safe, valid card object. */
export function normalizeCard(raw = {}) {
  const theme = getTheme(raw.t);
  const design = getDesign(theme, raw.d);
  const age = parseInt(raw.a, 10);
  return {
    t: theme.id,
    d: design.id,
    n: clean(raw.n, LIMITS.name),
    f: clean(raw.f, LIMITS.from),
    m: clean(raw.m, LIMITS.msg),
    a: Number.isFinite(age) && age > 0 && age < 150 ? age : "",
  };
}

/** Build the absolute share URL of the "View Shared Card" page. */
export function buildShareUrl(card, { fresh = false } = {}) {
  const c = normalizeCard(card);
  const url = new URL("card.html", location.href);
  url.search = "";
  url.hash = "";
  const p = url.searchParams;
  p.set("t", c.t);
  p.set("d", c.d);
  p.set("n", c.n);
  if (c.f) p.set("f", c.f);
  if (c.m) p.set("m", c.m);
  if (c.a) p.set("a", c.a);
  if (fresh) p.set("new", "1");
  return url.toString();
}

/** Read a card from the current page URL. Returns null if no name. */
export function readCardFromUrl(search = location.search) {
  const p = new URLSearchParams(search);
  const card = normalizeCard(Object.fromEntries(p.entries()));
  return card.n ? card : null;
}

export function isThemeId(id) {
  return Object.prototype.hasOwnProperty.call(THEMES, id);
}
