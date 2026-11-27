// Animated canvas environments. One engine, five moods.
const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789HAPPYBIRTHDAY";

export class FX {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {string} mode  vice | matrix | pana | party | cyber
   * @param {{scale?: number, intensity?: number}} opts
   */
  constructor(canvas, mode, opts = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.mode = mode;
    this.intensity = opts.intensity ?? 1;
    this.t = 0;
    this.raf = 0;
    this.running = false;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.onVis = () => (document.hidden ? this.pause() : this.play());
    document.addEventListener("visibilitychange", this.onVis);
    this.resize();
  }

  setMode(mode) {
    this.mode = mode;
    this.init();
    if (!this.running) this.frame();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.c.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.c.width = Math.round(this.w * dpr);
    this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.init();
    if (!this.running) this.frame();
  }

  init() {
    const { w, h } = this;
    const rnd = Math.random;
    if (this.mode === "matrix") {
      this.fs = Math.max(12, Math.min(18, w / 60));
      const cols = Math.ceil(w / this.fs);
      this.drops = Array.from({ length: cols }, () => ({
        y: rnd() * -h,
        v: 0.6 + rnd() * 1.4,
        len: 8 + Math.floor(rnd() * 22),
        chars: Array.from({ length: 40 }, () => GLYPHS[(rnd() * GLYPHS.length) | 0]),
      }));
    } else if (this.mode === "party") {
      this.bubbles = Array.from({ length: Math.round((w * h) / 26000) + 8 }, () => this.bubble(true));
    } else if (this.mode === "cyber") {
      this.rain = Array.from({ length: Math.round((w * h) / 5000) + 20 }, () => ({
        x: rnd() * w, y: rnd() * h, v: 6 + rnd() * 10, l: 8 + rnd() * 22,
      }));
    } else if (this.mode === "pana") {
      this.dust = [];
    } else if (this.mode === "vice") {
      this.stars = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd() * 0.5, s: rnd() }));
    }
  }

  bubble(anyY) {
    const cols = ["255,62,165", "62,240,255", "198,255,62", "255,224,62", "163,91,255"];
    return {
      x: Math.random() * this.w,
      y: anyY ? Math.random() * this.h : this.h + 60,
      r: 6 + Math.random() * 38,
      v: 0.2 + Math.random() * 0.6,
      c: cols[(Math.random() * cols.length) | 0],
      p: Math.random() * Math.PI * 2,
    };
  }

  play() {
    if (this.running || reduceMotion()) return this.frame();
    this.running = true;
    let last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(50, now - last);
      last = now;
      this.t += dt / 1000;
      this.frame(dt / 16.67);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.pause();
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
  }

  frame(k = 1) {
    const fn = this["draw_" + this.mode];
    if (fn) fn.call(this, k);
  }

  /* ---------- VICE: synthwave sun, perspective grid, stars ---------- */
  draw_vice() {
    const { ctx, w, h, t } = this;
    const hz = h * 0.58;
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, "#0b0018");
    sky.addColorStop(0.6, "#2a0638");
    sky.addColorStop(1, "#5a0a4a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, hz);
    for (const s of this.stars) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * Math.abs(Math.sin(t * 1.5 + s.s * 9))})`;
      ctx.fillRect(s.x * w, s.y * h, 1.5, 1.5);
    }
    // sun
    const R = Math.min(w, h) * 0.2;
    const cx = w * 0.5;
    const cy = hz - R * 0.25;
    const sg = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    sg.addColorStop(0, "#ffe14d");
    sg.addColorStop(0.5, "#ff8a3d");
    sg.addColorStop(1, "#ff2bd6");
    ctx.save();
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 60;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();
    // sun stripes
    ctx.fillStyle = "#2a0638";
    for (let i = 0; i < 7; i++) {
      const y = cy + R * (0.05 + i * 0.14) + ((t * 8) % (R * 0.14));
      const hh = 2 + i * 1.6;
      if (y < cy + R) ctx.fillRect(cx - R, y, R * 2, hh);
    }
    // ground
    const g = ctx.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, "#1a0024");
    g.addColorStop(1, "#05000a");
    ctx.fillStyle = g;
    ctx.fillRect(0, hz, w, h - hz);
    ctx.strokeStyle = "rgba(255,43,214,.55)";
    ctx.lineWidth = 1.2;
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 8;
    const off = (t * 0.6) % 1;
    for (let i = 0; i < 18; i++) {
      const p = (i + off) / 18;
      const y = hz + (h - hz) * p * p;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = -20; i <= 20; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * (w / 40), hz);
      ctx.lineTo(cx + i * (w / 4), h);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    // palm silhouettes
    this.palm(w * 0.08, hz + 4, h * 0.42, -0.08);
    this.palm(w * 0.93, hz + 4, h * 0.5, 0.1);
    this.palm(w * 0.82, hz + 4, h * 0.3, 0.05);
  }

  palm(x, base, H, lean) {
    const { ctx, t } = this;
    ctx.save();
    ctx.fillStyle = "#0a0012";
    ctx.strokeStyle = "#0a0012";
    ctx.lineWidth = Math.max(4, H * 0.035);
    ctx.lineCap = "round";
    const topX = x + H * lean;
    const topY = base - H;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + H * lean * 0.2, base - H * 0.5, topX, topY);
    ctx.stroke();
    const sway = Math.sin(t * 0.8 + x) * 0.05;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.5 + sway;
      const L = H * 0.38;
      ctx.lineWidth = Math.max(2, H * 0.018);
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(
        topX + Math.cos(a) * L * 0.6, topY + Math.sin(a) * L * 0.6 - L * 0.15,
        topX + Math.cos(a) * L, topY + Math.sin(a) * L + L * 0.45
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- MATRIX: digital rain ---------- */
  draw_matrix(k = 1) {
    const { ctx, w, h, fs } = this;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `${fs}px "Share Tech Mono", monospace`;
    ctx.textBaseline = "top";
    this.drops.forEach((d, i) => {
      d.y += d.v * k * fs * 0.25 * this.intensity;
      if (d.y - d.len * fs > h) {
        d.y = Math.random() * -h * 0.5;
        d.v = 0.6 + Math.random() * 1.4;
      }
      if (Math.random() < 0.05) d.chars[(Math.random() * d.chars.length) | 0] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      const x = i * fs;
      for (let j = 0; j < d.len; j++) {
        const y = d.y - j * fs;
        if (y < -fs || y > h) continue;
        const a = 1 - j / d.len;
        ctx.fillStyle = j === 0 ? "rgba(220,255,230,.95)" : `rgba(0,255,102,${a * 0.75})`;
        ctx.fillText(d.chars[(j + ((d.y / fs) | 0)) % d.chars.length], x, y);
      }
    });
  }

  /* ---------- PANAVISION: projector flicker, grain, dust, scratches ---------- */
  draw_pana() {
    const { ctx, w, h, t } = this;
    const g = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
    const f = 0.9 + Math.random() * 0.1;
    g.addColorStop(0, `rgba(70,38,20,${0.9 * f})`);
    g.addColorStop(0.6, "#1c0f0a");
    g.addColorStop(1, "#070403");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // projector beam
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const bx = w * 0.5 + Math.sin(t * 0.3) * w * 0.02;
    const beam = ctx.createLinearGradient(bx, 0, bx, h);
    beam.addColorStop(0, "rgba(255,220,150,.10)");
    beam.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx - 20, 0);
    ctx.lineTo(bx + 20, 0);
    ctx.lineTo(bx + w * 0.45, h);
    ctx.lineTo(bx - w * 0.45, h);
    ctx.fill();
    ctx.restore();
    // grain
    const n = Math.round((w * h) / 900);
    for (let i = 0; i < n; i++) {
      const v = Math.random() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v * 0.9},${v * 0.7},${Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }
    // scratches
    if (Math.random() < 0.15) {
      ctx.strokeStyle = "rgba(255,240,210,.18)";
      ctx.lineWidth = 1;
      const x = Math.random() * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (Math.random() - 0.5) * 20, h);
      ctx.stroke();
    }
    // dust
    if (Math.random() < 0.3) this.dust.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 3 + 0.5, life: 3 });
    this.dust = this.dust.filter((d) => d.life-- > 0);
    ctx.fillStyle = "rgba(255,245,220,.35)";
    for (const d of this.dust) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---------- PARTY: floating neon bokeh ---------- */
  draw_party(k = 1) {
    const { ctx, w, h, t } = this;
    ctx.fillStyle = "#07020f";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    this.bubbles.forEach((b, i) => {
      b.y -= b.v * k * this.intensity;
      const x = b.x + Math.sin(t * 0.7 + b.p) * 18;
      if (b.y < -60) this.bubbles[i] = this.bubble(false);
      const g = ctx.createRadialGradient(x, b.y, 0, x, b.y, b.r);
      g.addColorStop(0, `rgba(${b.c},.35)`);
      g.addColorStop(0.7, `rgba(${b.c},.08)`);
      g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  /* ---------- CYBER: rain, skyline, glitch bars ---------- */
  draw_cyber(k = 1) {
    const { ctx, w, h, t } = this;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#03040f");
    g.addColorStop(1, "#14061f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // skyline
    if (!this.city || this.city.w !== w) {
      const b = [];
      let x = 0;
      while (x < w) {
        const bw = 30 + Math.random() * 70;
        b.push({ x, bw, bh: h * (0.15 + Math.random() * 0.4), lit: Math.random() });
        x += bw + 4;
      }
      this.city = { w, b };
    }
    for (const b of this.city.b) {
      ctx.fillStyle = "#0a0b1c";
      ctx.fillRect(b.x, h - b.bh, b.bw, b.bh);
      ctx.fillStyle = b.lit > 0.5 ? "rgba(0,240,255,.25)" : "rgba(255,42,109,.22)";
      for (let y = h - b.bh + 8; y < h - 6; y += 12)
        for (let x = b.x + 5; x < b.x + b.bw - 5; x += 10)
          if (((x * 7 + y * 13) | 0) % 5 === 0) ctx.fillRect(x, y, 4, 5);
    }
    // rain
    ctx.strokeStyle = "rgba(120,220,255,.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const r of this.rain) {
      r.y += r.v * k;
      r.x -= r.v * k * 0.12;
      if (r.y > h) { r.y = -r.l; r.x = Math.random() * w * 1.1; }
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.l * 0.12, r.y + r.l);
    }
    ctx.stroke();
    // glitch
    if (Math.sin(t * 3) > 0.96) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(0,240,255,.12)" : "rgba(255,42,109,.12)";
      ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 18);
    }
  }
}

/* ---------- Confetti burst (one-shot) ---------- */
export function confetti(colors, { count = 160, origin } = {}) {
  if (reduceMotion()) return;
  const c = document.createElement("canvas");
  c.className = "confetti-layer";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  c.width = W * dpr;
  c.height = H * dpr;
  const ctx = c.getContext("2d");
  ctx.scale(dpr, dpr);
  const ox = origin?.x ?? W / 2, oy = origin?.y ?? H * 0.45;
  const parts = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const s = 4 + Math.random() * 10;
    return {
      x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6,
      w: 5 + Math.random() * 7, h: 8 + Math.random() * 10,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: colors[(Math.random() * colors.length) | 0],
    };
  });
  let life = 0;
  const step = () => {
    life++;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.shadowColor = p.c;
      ctx.shadowBlur = 8;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      ctx.restore();
    }
    if (life < 220) requestAnimationFrame(step);
    else c.remove();
  };
  requestAnimationFrame(step);
}
