import { getTheme, getDesign, photoUrl } from "./data.js";
import { FX } from "./fx.js";

const AGE_LABEL = {
  vice: (a) => `LEVEL ${a} UNLOCKED`,
  matrix: (a) => `v${a}.0 LOADED`,
  pana: (a) => `${a}th Anniversary Showing`,
  party: (a) => `${a} TODAY`,
  cyber: (a) => `CYCLE ${a} // ONLINE`,
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export const greeting = (name) => `Happy Birthday, ${name || "Friend"}!`;

/**
 * Render (or re-render) a card into `host`. All user text goes through textContent.
 * @returns {{update(card): void, destroy(): void, root: HTMLElement}}
 */
export function mountCard(host, card, { animate = true, heading = "h2" } = {}) {
  host.replaceChildren();
  const root = el("article", "card");
  root.setAttribute("aria-live", "polite");
  const media = el("div", "card__media");
  const img = el("img", "card__img");
  img.alt = "";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  media.append(img);
  const fxCanvas = el("canvas", "card__fx");
  fxCanvas.setAttribute("aria-hidden", "true");
  const shade = el("div", "card__shade");
  const grain = el("div", "card__grain");
  const badge = el("span", "card__badge");
  const age = el("span", "card__age");
  const body = el("div", "card__body");
  const title = el(heading, "card__title");
  const hb = el("span", "card__hb", "Happy Birthday,");
  const nm = el("span", "card__name");
  title.append(hb, " ", nm);
  const msg = el("p", "card__msg");
  const from = el("p", "card__from");
  body.append(title, msg, from);
  const bars = el("div", "card__bars");
  const credit = el("div", "card__credit");
  const presents = el("div", "card__presents");
  bars.append(el("span", "bar bar--top"), el("span", "bar bar--bottom"));
  root.append(media, fxCanvas, shade, grain, bars, presents, badge, age, body, credit);
  host.append(root);

  let fx = null;
  let lastTheme = null;
  let lastName = null;

  function update(c) {
    const theme = getTheme(c.t);
    const design = getDesign(theme, c.d);
    const name = c.n || "Friend";
    root.dataset.theme = theme.id;
    root.style.setProperty("--len", Math.max(name.length + 1, 7));
    const src = photoUrl(design, 1400);
    if (img.dataset.src !== src) {
      root.classList.add("is-loading");
      img.onload = () => root.classList.remove("is-loading");
      img.onerror = () => root.classList.remove("is-loading");
      img.dataset.src = src;
      img.src = src;
    }
    title.setAttribute("aria-label", greeting(name));
    badge.textContent = theme.badge;
    age.textContent = c.a ? AGE_LABEL[theme.id](c.a) : "";
    age.hidden = !c.a;
    msg.textContent = c.m || "";
    msg.hidden = !c.m;
    from.textContent = c.f ? (theme.id === "matrix" ? `> sender: ${c.f}` : `— with love, ${c.f}`) : "";
    from.hidden = !c.f;
    presents.textContent = theme.id === "pana" ? (c.f ? `${c.f} presents` : "A Birthday Picture") : "";
    credit.textContent =
      theme.id === "pana" ? "Filmed in SUPER PANAVISION 70 · Color by Birthdaycolor" : "";

    const nameText = `${name}!`;
    if (theme.id === "matrix" && animate && (lastName !== nameText || lastTheme !== theme.id)) {
      decode(nm, nameText);
    } else if (nm.textContent !== nameText || lastTheme !== theme.id) {
      nm.textContent = nameText;
    }
    nm.dataset.text = nameText; // for chromatic / extrude pseudo-elements

    if (theme.id !== lastTheme) {
      const wantsFx = theme.id === "matrix" || theme.id === "cyber";
      if (wantsFx) {
        if (!fx) fx = new FX(fxCanvas, theme.id, { intensity: 0.8 });
        else fx.setMode(theme.id);
        animate ? fx.play() : fx.frame();
      } else if (fx) {
        fx.destroy();
        fx = null;
        fxCanvas.getContext("2d").clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      }
      if (animate) {
        root.classList.remove("pop");
        void root.offsetWidth;
        root.classList.add("pop");
      }
    }
    lastTheme = theme.id;
    lastName = nameText;
  }

  update(card);
  return { update, root, destroy: () => fx && fx.destroy() };
}

/* Matrix-style decode effect */
const SCRAMBLE = "アカサタナハマヤラワ01ABCDEFXYZ#$%&*";
function decode(node, text) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = text;
    return;
  }
  const token = Symbol();
  node._decode = token;
  let frame = 0;
  const total = 18 + text.length * 2;
  const tick = () => {
    if (node._decode !== token) return;
    frame++;
    const done = Math.floor((frame / total) * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      out += i < done || text[i] === " " ? text[i] : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
    }
    node.textContent = out;
    if (frame < total) requestAnimationFrame(tick);
    else node.textContent = text;
  };
  tick();
}

/* ------------------------------------------------------------------ */
/*  PNG / JPG export: the card is redrawn natively on a canvas so the  */
/*  download is crisp (1600×1000) and identical on every device.       */
/* ------------------------------------------------------------------ */

const FONTS = {
  vice: { hb: '400 {s}px "Anton"', name: '400 {s}px "Anton"', body: '600 {s}px "Outfit"', upper: true },
  matrix: { hb: '400 {s}px "Share Tech Mono"', name: '400 {s}px "Share Tech Mono"', body: '400 {s}px "Share Tech Mono"', upper: true },
  pana: { hb: '400 {s}px "Yellowtail"', name: '400 {s}px "Limelight"', body: 'italic 500 {s}px "Playfair Display"', upper: false },
  party: { hb: '400 {s}px "Monoton"', name: '400 {s}px "Tilt Neon"', body: '500 {s}px "Outfit"', upper: false },
  cyber: { hb: '700 {s}px "Orbitron"', name: '900 {s}px "Orbitron"', body: '500 {s}px "Rajdhani"', upper: true },
};
const font = (tpl, s) => tpl.replace("{s}", Math.round(s));

function loadImage(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.referrerPolicy = "no-referrer";
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Image failed to load"));
    i.src = src;
  });
}

function cover(ctx, img, W, H) {
  const r = Math.max(W / img.width, H / img.height);
  const w = img.width * r, h = img.height * r;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function fit(ctx, tpl, text, maxW, start, min) {
  let s = start;
  ctx.font = font(tpl, s);
  while (ctx.measureText(text).width > maxW && s > min) {
    s -= 2;
    ctx.font = font(tpl, s);
  }
  return s;
}

function wrap(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
}

export async function renderCardCanvas(card) {
  const theme = getTheme(card.t);
  const design = getDesign(theme, card.d);
  const F = FONTS[theme.id];
  const W = 1600, H = 1000;
  const name = card.n || "Friend";
  const hbText = F.upper ? "HAPPY BIRTHDAY," : "Happy Birthday,";
  const nameText = (F.upper ? name.toUpperCase() : name) + "!";

  await Promise.all(
    [F.hb, F.name, F.body].map((f) => document.fonts.load(font(f, 40), hbText + nameText).catch(() => {}))
  );
  const img = await loadImage(photoUrl(design, 1600));

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  // photo + grade
  const filters = {
    vice: "saturate(1.35) contrast(1.08)",
    matrix: "grayscale(1) contrast(1.35) brightness(.75)",
    pana: "saturate(1.55) contrast(1.12) sepia(.18)",
    party: "saturate(1.3) contrast(1.05)",
    cyber: "saturate(1.4) contrast(1.15) hue-rotate(-8deg)",
  };
  ctx.filter = filters[theme.id];
  cover(ctx, img, W, H);
  ctx.filter = "none";

  if (theme.id === "matrix") {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#00ff66";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    // static rain columns
    ctx.font = '26px "Share Tech Mono"';
    for (let x = 0; x < W; x += 26) {
      const y0 = Math.random() * H, len = 6 + Math.random() * 14;
      for (let j = 0; j < len; j++) {
        ctx.fillStyle = j === 0 ? "rgba(220,255,230,.9)" : `rgba(0,255,102,${0.5 * (1 - j / len)})`;
        ctx.fillText(SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0], x, y0 - j * 26);
      }
    }
  }

  // legibility shade
  const shade = ctx.createLinearGradient(0, H, W * 0.6, 0);
  shade.addColorStop(0, "rgba(0,0,0,.82)");
  shade.addColorStop(0.55, "rgba(0,0,0,.35)");
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  if (theme.id === "vice") {
    const tint = ctx.createLinearGradient(0, 0, W, H);
    tint.addColorStop(0, "rgba(255,43,214,.18)");
    tint.addColorStop(1, "rgba(34,228,255,.12)");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);
  }
  if (theme.id === "cyber" || theme.id === "matrix") {
    ctx.fillStyle = "rgba(0,0,0,.18)";
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  }

  // letterbox for Panavision (2.39:1 inside 16:10)
  let top = 0, bottom = H;
  if (theme.id === "pana") {
    const vis = W / 2.39;
    top = (H - vis) / 2;
    bottom = H - top;
    ctx.fillStyle = "#050302";
    ctx.fillRect(0, 0, W, top);
    ctx.fillRect(0, bottom, W, top);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f3dca5";
    ctx.font = '400 34px "Limelight"';
    ctx.fillText((card.f ? `${card.f} presents` : "A Birthday Picture").toUpperCase(), W / 2, top / 2 + 12);
    ctx.font = 'italic 500 26px "Playfair Display"';
    ctx.fillStyle = "rgba(243,220,165,.75)";
    ctx.fillText("Filmed in SUPER PANAVISION 70 · Color by Birthdaycolor", W / 2, bottom + top / 2 + 9);
    ctx.textAlign = "left";
    // grain
    for (let i = 0; i < 9000; i++) {
      const v = Math.random() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.07})`;
      ctx.fillRect(Math.random() * W, top + Math.random() * (bottom - top), 2, 2);
    }
  }

  // badge
  const [a1, a2, a3] = theme.colors;
  ctx.font = theme.id === "pana" ? '400 40px "Limelight"' : font(F.name.replace("900", "700"), 40);
  const bw = Math.max(90, ctx.measureText(theme.badge).width + 44);
  const bx = W - bw - 48, by = top + 40;
  ctx.save();
  ctx.shadowColor = a1;
  ctx.shadowBlur = 30;
  roundRect(ctx, bx, by, bw, 74, 18);
  ctx.fillStyle = theme.id === "matrix" ? "rgba(0,20,8,.85)" : theme.id === "pana" ? "#b3261e" : a1;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = theme.id === "matrix" ? a1 : theme.id === "pana" ? "#fff3d6" : "#0b0014";
  ctx.textAlign = "center";
  ctx.fillText(theme.badge, bx + bw / 2, by + 52);
  ctx.textAlign = "left";

  // text block (bottom-left)
  const X = 90, maxW = W - 180;
  let y = bottom - 90;
  ctx.textBaseline = "alphabetic";

  // from + message measured upward
  const bodySize = theme.id === "pana" ? 34 : 36;
  ctx.font = font(F.body, bodySize);
  const msgLines = card.m ? wrap(ctx, card.m, maxW * 0.8) : [];
  const fromLine = card.f ? (theme.id === "matrix" ? `> sender: ${card.f}` : `— with love, ${card.f}`) : "";
  const ageLabel = card.a ? AGE_LABEL[theme.id](card.a) : "";

  const blockBelow = (msgLines.length ? msgLines.length * (bodySize * 1.35) + 18 : 0) + (fromLine ? bodySize * 1.5 : 0);
  y -= blockBelow;

  const nameMax = theme.id === "pana" ? 170 : 200;
  const ns = fit(ctx, F.name, nameText, maxW, nameMax, 56);
  const hs = theme.id === "pana" ? 92 : theme.id === "party" ? 64 : Math.min(96, ns * 0.55);
  const nameY = y;
  const hbY = nameY - ns * (theme.id === "pana" ? 0.95 : 0.98);

  ctx.save();
  if (theme.id === "vice") ctx.setTransform(1, 0, -0.12, 1, 0.12 * nameY, 0);

  // "Happy Birthday,"
  ctx.font = font(F.hb, hs);
  drawStyled(ctx, theme.id, hbText, X, hbY, hs, "hb");
  // Name
  ctx.font = font(F.name, ns);
  drawStyled(ctx, theme.id, nameText, X, nameY, ns, "name");
  ctx.restore();

  // age chip (above greeting)
  if (ageLabel) {
    ctx.font = font(F.body.replace("italic ", ""), 28);
    const tw = ctx.measureText(ageLabel.toUpperCase()).width + 36;
    const ay = hbY - hs - 34;
    roundRect(ctx, X, ay - 34, tw, 48, 24);
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fill();
    ctx.strokeStyle = a2 || a1;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = a2 || a1;
    ctx.fillText(ageLabel.toUpperCase(), X + 18, ay);
  }

  // message + from
  let ly = nameY + 26;
  ctx.font = font(F.body, bodySize);
  ctx.fillStyle = theme.id === "matrix" ? "#b8ffd2" : "rgba(255,255,255,.92)";
  ctx.shadowColor = "rgba(0,0,0,.8)";
  ctx.shadowBlur = 10;
  for (const l of msgLines) {
    ly += bodySize * 1.35;
    ctx.fillText(l, X, ly);
  }
  if (fromLine) {
    ly += bodySize * 1.5;
    ctx.fillStyle = a3 || a1;
    ctx.fillText(fromLine, X, ly);
  }
  ctx.shadowBlur = 0;

  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,.45)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  return c;
}

function drawStyled(ctx, id, text, x, y, size, part) {
  ctx.lineJoin = "round";
  if (id === "vice") {
    const g = ctx.createLinearGradient(0, y - size, 0, y);
    g.addColorStop(0, "#ffe14d");
    g.addColorStop(0.5, "#ff8a3d");
    g.addColorStop(1, "#ff2bd6");
    ctx.lineWidth = size * 0.09;
    ctx.strokeStyle = "#2a0638";
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = size * 0.35;
    ctx.strokeText(text, x, y);
    ctx.shadowBlur = 0;
    ctx.fillStyle = g;
    ctx.fillText(text, x, y);
  } else if (id === "matrix") {
    ctx.shadowColor = "#00ff66";
    ctx.shadowBlur = size * 0.4;
    ctx.fillStyle = part === "name" ? "#b8ffd2" : "#00ff66";
    ctx.fillText(text, x, y);
    ctx.shadowBlur = size * 0.15;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
  } else if (id === "pana") {
    if (part === "hb") {
      ctx.fillStyle = "#fff3d6";
      ctx.shadowColor = "rgba(0,0,0,.7)";
      ctx.shadowBlur = 12;
      ctx.fillText(text, x, y);
      ctx.shadowBlur = 0;
      return;
    }
    // 3D extruded title
    const depth = Math.round(size * 0.08);
    for (let i = depth; i > 0; i--) {
      ctx.fillStyle = i === depth ? "#2a0a06" : "#8f1d14";
      ctx.fillText(text, x + i, y + i);
    }
    const g = ctx.createLinearGradient(0, y - size * 0.8, 0, y);
    g.addColorStop(0, "#fff3c4");
    g.addColorStop(0.5, "#ffcf5a");
    g.addColorStop(1, "#d98a1c");
    ctx.fillStyle = g;
    ctx.fillText(text, x, y);
  } else if (id === "party") {
    const col = part === "name" ? "#ff3ea5" : "#3ef0ff";
    ctx.shadowColor = col;
    for (const b of [size * 0.6, size * 0.3, size * 0.1]) {
      ctx.shadowBlur = b;
      ctx.fillStyle = col;
      ctx.fillText(text, x, y);
    }
    ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(1.5, size * 0.02);
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.strokeText(text, x, y);
  } else if (id === "cyber") {
    const o = Math.max(2, size * 0.035);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(255,42,109,.9)";
    ctx.fillText(text, x - o, y);
    ctx.fillStyle = "rgba(0,240,255,.9)";
    ctx.fillText(text, x + o, y);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = part === "name" ? "#f4feff" : "#f9f871";
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = size * 0.2;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
  }
}

export async function downloadCard(card, type = "png") {
  const canvas = await renderCardCanvas(card);
  const mime = type === "jpg" ? "image/jpeg" : "image/png";
  const blob = await new Promise((r) => canvas.toBlob(r, mime, 0.92));
  const safe = (card.n || "friend").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "friend";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `happy-birthday-${safe}-${card.t}.${type}`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return blob;
}
