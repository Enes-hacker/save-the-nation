import { getTheme } from "./data.js";
import { applyTheme, toast, copyText, playTune, stopTune, isPlaying } from "./common.js";
import { mountCard, greeting, downloadCard } from "./card.js";
import { readCardFromUrl, buildShareUrl } from "./share.js";
import { confetti } from "./fx.js";

const $ = (s) => document.querySelector(s);
const card = readCardFromUrl();

if (!card) {
  applyTheme(new URLSearchParams(location.search).get("t") || "vice");
  $("#view").hidden = true;
  $("#empty").hidden = false;
} else {
  start(card);
}

function start(card) {
  const theme = applyTheme(card.t);
  const fresh = new URLSearchParams(location.search).has("new");
  const shareUrl = buildShareUrl(card);
  document.title = `${greeting(card.n)} 🎂`;

  // Clean the "new" flag from the address bar so the creator copies the clean link
  if (fresh) history.replaceState(null, "", shareUrl);

  const view = mountCard($("#card"), card, { animate: true, heading: "h1" });

  // ---------- creator banner ----------
  if (fresh) {
    $("#created").hidden = false;
    $("#share-url").value = shareUrl;
    $("#share-url").addEventListener("focus", (e) => e.target.select());
    $("#copy-inline").addEventListener("click", () => doCopy());
  }

  // Edit link: back to the creator with everything pre-filled
  const edit = new URL("./", location.href);
  edit.searchParams.set("theme", card.t);
  edit.searchParams.set("design", card.d);
  for (const k of ["n", "f", "a", "m"]) if (card[k]) edit.searchParams.set(k, card[k]);
  $("#edit").href = edit;
  $("#edit").hidden = !fresh;
  const makeOwn = new URL("./", location.href);
  makeOwn.searchParams.set("theme", card.t);
  document.querySelectorAll('a[href="./"]:not(#edit)').forEach((a) => (a.href = makeOwn));

  // ---------- share ----------
  async function doCopy() {
    const ok = await copyText(shareUrl);
    toast(ok ? "Link copied — paste it anywhere 🎉" : "Couldn't copy. Select the link and copy it manually.");
  }
  $("#copy").addEventListener("click", doCopy);

  const text = `${greeting(card.n)} 🎂 I made you a card:`;
  if (navigator.share) {
    $("#native-share").hidden = false;
    $("#native-share").addEventListener("click", () =>
      navigator.share({ title: greeting(card.n), text, url: shareUrl }).catch(() => {})
    );
  }
  const enc = encodeURIComponent;
  $("#s-wa").href = `https://wa.me/?text=${enc(`${text} ${shareUrl}`)}`;
  $("#s-tg").href = `https://t.me/share/url?url=${enc(shareUrl)}&text=${enc(text)}`;
  $("#s-x").href = `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(shareUrl)}`;
  $("#s-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl)}`;
  $("#s-mail").href = `mailto:?subject=${enc(greeting(card.n) + " 🎂")}&body=${enc(`${text}\n\n${shareUrl}`)}`;

  // ---------- downloads ----------
  for (const [id, type] of [["#dl-png", "png"], ["#dl-jpg", "jpg"]]) {
    $(id).addEventListener("click", async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.classList.add("is-busy");
      try {
        await downloadCard(card, type);
        toast(`Saved as ${type.toUpperCase()} (1600×1000)`);
      } catch (err) {
        console.error(err);
        toast("Download failed — check your connection and try again.");
      } finally {
        b.disabled = false;
        b.classList.remove("is-busy");
      }
    });
  }

  // ---------- QR ----------
  $("#qr-btn").addEventListener("click", () => {
    const box = $("#qr");
    box.replaceChildren();
    if (window.QRCode) {
      new window.QRCode(box, { text: shareUrl, width: 220, height: 220, colorDark: "#000", colorLight: "#fff", correctLevel: window.QRCode.CorrectLevel.M });
    } else {
      box.textContent = "QR library could not load.";
    }
    $("#qr-dialog").showModal();
  });

  // ---------- music ----------
  const tuneBtn = $("#tune");
  let tuneTimer;
  const setTuneUi = (on) => {
    tuneBtn.setAttribute("aria-pressed", String(on));
    tuneBtn.textContent = on ? "■ Stop song" : "♪ Play song";
  };
  const startTune = () => {
    const a = playTune(card.t);
    if (!a) return;
    setTuneUi(true);
    clearInterval(tuneTimer);
    tuneTimer = setInterval(() => {
      if (!isPlaying()) {
        stopTune();
        setTuneUi(false);
        clearInterval(tuneTimer);
      }
    }, 400);
  };
  tuneBtn.addEventListener("click", () => {
    if (tuneBtn.getAttribute("aria-pressed") === "true") {
      stopTune();
      setTuneUi(false);
    } else startTune();
  });

  // ---------- reveal ----------
  const celebrate = () => {
    const r = $("#card").getBoundingClientRect();
    confetti(theme.colors, { origin: { x: r.left + r.width / 2, y: r.top + r.height * 0.6 } });
  };
  const reveal = (withSound) => {
    const host = $("#card");
    host.classList.remove("revealed");
    void host.offsetWidth;
    host.classList.add("revealed");
    view.update(card);
    setTimeout(celebrate, 350);
    if (withSound) startTune();
  };
  $("#replay").addEventListener("click", () => runIntro(card, theme, () => reveal(true)));

  if (fresh) {
    reveal(false);
  } else {
    runIntro(card, theme, () => reveal(true));
  }
}

/* ------------------------------------------------------------------ */
/* Theme-specific opening sequences                                    */
/* ------------------------------------------------------------------ */
function runIntro(card, theme, done) {
  const box = $("#intro");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.replaceChildren();
  box.className = `intro intro--${theme.id}`;
  box.hidden = false;
  document.body.classList.add("intro-open");
  const sender = card.f || null;

  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const stage = mk("div", "intro__stage");
  box.append(stage);
  const openBtn = mk("button", "btn btn--primary btn--lg intro__btn");
  openBtn.type = "button";

  const finish = () => {
    box.classList.add("intro--out");
    setTimeout(() => {
      box.hidden = true;
      box.classList.remove("intro--out");
      document.body.classList.remove("intro-open");
      done();
    }, reduce ? 0 : 450);
  };
  const go = (anim, ms) => {
    openBtn.disabled = true;
    anim?.();
    setTimeout(finish, reduce ? 0 : ms);
  };

  if (theme.id === "vice") {
    const phone = mk("div", "phone");
    const notif = mk("div", "phone__notif");
    notif.append(
      mk("span", "phone__app", "MESSAGES · now"),
      mk("strong", "phone__from", sender ? sender : "Unknown number"),
      mk("span", "phone__text", `Yo ${card.n}! Got a little something for you. Meet me at sunset. 🌴`)
    );
    phone.append(mk("div", "phone__time", "7:47 PM"), notif);
    openBtn.textContent = "Open message";
    stage.append(phone, openBtn);
    openBtn.onclick = () => go(() => box.classList.add("is-go"), 900);
  } else if (theme.id === "matrix") {
    const term = mk("pre", "term");
    term.setAttribute("aria-live", "polite");
    stage.append(term);
    const lines = [
      `> Wake up, ${card.n}…`,
      `> Incoming transmission from ${sender || "an unknown operator"}.`,
      "> Payload: 1 × birthday.exe",
      "> Accept the transmission?_",
    ];
    typeLines(term, lines, reduce).then(() => {
      openBtn.textContent = "Accept [ENTER]";
      stage.append(openBtn);
      openBtn.focus();
    });
    openBtn.onclick = () => go(() => term.append("\n> Decrypting… ██████████ 100%"), 800);
  } else if (theme.id === "pana") {
    const leader = mk("div", "leader");
    const num = mk("span", "leader__num", "");
    leader.append(mk("span", "leader__sweep"), mk("span", "leader__cross"), num);
    const title = mk("p", "pana-title", sender ? `${sender} presents` : "Tonight's feature");
    openBtn.textContent = "▶ Roll film";
    stage.append(title, leader, openBtn);
    num.textContent = "▶";
    openBtn.onclick = () => {
      openBtn.disabled = true;
      openBtn.hidden = true;
      box.classList.add("is-go");
      let n = 5;
      num.textContent = n;
      const iv = setInterval(() => {
        n--;
        if (n <= 0) {
          clearInterval(iv);
          finish();
        } else num.textContent = n;
      }, reduce ? 1 : 520);
    };
  } else if (theme.id === "party") {
    const gift = mk("div", "gift");
    gift.append(mk("span", "gift__lid"), mk("span", "gift__box"), mk("span", "gift__ribbon"));
    stage.append(mk("p", "intro__line", `A gift for ${card.n}`), gift);
    openBtn.textContent = "🎁 Tap to unwrap";
    stage.append(openBtn);
    openBtn.onclick = () => go(() => box.classList.add("is-go"), 900);
    gift.onclick = () => openBtn.click();
  } else {
    const panel = mk("div", "decrypt");
    const bar = mk("div", "decrypt__bar");
    const fill = mk("span", "decrypt__fill");
    bar.append(fill);
    panel.append(
      mk("p", "decrypt__head", "// ENCRYPTED PACKET RECEIVED"),
      mk("p", "decrypt__meta", `TO: ${card.n.toUpperCase()}  ·  FROM: ${(sender || "ANONYMOUS").toUpperCase()}`),
      bar
    );
    openBtn.textContent = "Decrypt ⏎";
    stage.append(panel, openBtn);
    openBtn.onclick = () => go(() => box.classList.add("is-go"), 1100);
  }
  if (theme.id !== "matrix") setTimeout(() => openBtn.focus(), 50);
}

function typeLines(node, lines, instant) {
  return new Promise((res) => {
    if (instant) {
      node.textContent = lines.join("\n");
      return res();
    }
    let li = 0, ci = 0;
    node.textContent = "";
    const tick = () => {
      if (li >= lines.length) return res();
      const line = lines[li];
      node.textContent += line[ci++];
      if (ci >= line.length) {
        li++;
        ci = 0;
        if (li < lines.length) node.textContent += "\n";
        setTimeout(tick, 380);
      } else setTimeout(tick, 28);
    };
    tick();
  });
}
