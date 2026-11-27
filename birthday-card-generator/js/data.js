// Themes ("environments") and their card designs.
// All photos are free-to-use images from Unsplash (https://unsplash.com/license),
// served from the Unsplash CDN, which allows cross-origin use (needed for PNG export).

const U = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const THEMES = {
  vice: {
    id: "vice",
    label: "GTA VI",
    brand: "BIRTHDAY",
    badge: "VI",
    tagline: "Sunset neon, palm trees and fast cars. Leonida-grade birthday energy.",
    colors: ["#ff2bd6", "#ff8a3d", "#22e4ff", "#ffe14d", "#b44dff"],
    fx: "vice",
    designs: [
      { id: "sunset", name: "Sunset Palms", photo: "1523595857-fe9ee689f76f" },
      { id: "pink", name: "Pink Horizon", photo: "1623424455593-da762bf80815" },
      { id: "supercar", name: "Midnight Supercar", photo: "1629935643068-f5b616b00655" },
      { id: "boulevard", name: "Neon Boulevard", photo: "1582987144051-9031c6a85290" },
      { id: "deco", name: "Art Deco Drive", photo: "1571042804889-1438b1d607a2" },
      { id: "fireworks", name: "Skyline Fireworks", photo: "1601747297625-cf77828558db" },
    ],
  },
  matrix: {
    id: "matrix",
    label: "Matrix",
    brand: "BIRTHDAY.EXE",
    badge: "01",
    tagline: "Green rain, black terminals. Decode a birthday that bends reality.",
    colors: ["#00ff66", "#7dffb0", "#00c94f", "#d6ffe6"],
    fx: "matrix",
    designs: [
      { id: "rain", name: "Code Rain", photo: "1526374965328-7f61d4dc18c5" },
      { id: "signal", name: "Deep Signal", photo: "1547190027-9156686aa2f0" },
      { id: "terminal", name: "Green Terminal", photo: "1608742213509-815b97c30b36" },
      { id: "glitch", name: "Glitch Field", photo: "1601068674997-00ddd7344c40" },
      { id: "source", name: "Source Code", photo: "1516259762381-22954d7d3ad2" },
      { id: "cake", name: "Digital Cake", photo: "1610670444950-0b29430891b4" },
    ],
  },
  pana: {
    id: "pana",
    label: "1950s Panavision",
    brand: "BIRTHDAY PICTURES",
    badge: "1955",
    tagline: "Filmed in glorious Super Panavision 70. Chrome, Technicolor and a standing ovation.",
    colors: ["#ffcf5a", "#ff5a4e", "#5ee0d0", "#fff3d6", "#ff9ec7"],
    fx: "pana",
    designs: [
      { id: "diner", name: "Chrome Diner", photo: "1712669079274-57e5de8aca9e" },
      { id: "pinup", name: "Soda Fountain", photo: "1536255187577-810d29780d1d" },
      { id: "drivein", name: "Neon Drive-In", photo: "1692634822194-ac6c7fef6d35" },
      { id: "cadillac", name: "Cherry Cruiser", photo: "1683372646973-16f862ba1a4b" },
      { id: "marquee", name: "Grand Marquee", photo: "1563381013529-1c922c80ac8d" },
      { id: "cinema", name: "Picture Palace", photo: "1627133805103-ce2d34ccdd37" },
    ],
  },
  party: {
    id: "party",
    label: "Neon Party",
    brand: "GLOW PARTY",
    badge: "★",
    tagline: "Classic birthday glow: neon signs, candles, confetti and fireworks.",
    colors: ["#ff3ea5", "#3ef0ff", "#c6ff3e", "#ffe03e", "#a35bff"],
    fx: "party",
    designs: [
      { id: "candles", name: "Candle Glow", photo: "1464349153735-7db50ed83c84" },
      { id: "confetti", name: "Confetti Night", photo: "1492684223066-81342ee5ff30" },
      { id: "script", name: "Neon Script", photo: "1607977166054-ba266c446ba3" },
      { id: "sign", name: "Silver Sign", photo: "1765947379029-3ee784b877a7" },
      { id: "curtain", name: "Glitter Curtain", photo: "1761300725208-e8f92da35f5c" },
      { id: "sky", name: "Fireworks Sky", photo: "1546271876-af6caec5fae5" },
    ],
  },
  cyber: {
    id: "cyber",
    label: "Cyber 2099",
    brand: "B-DAY//2099",
    badge: "2099",
    tagline: "Rain-soaked megacity, holograms and chrome. Your birthday, uplinked.",
    colors: ["#00f0ff", "#ff2a6d", "#f9f871", "#7a5cff"],
    fx: "cyber",
    designs: [
      { id: "district", name: "Rain District", photo: "1601042879364-f3947d3f9c16" },
      { id: "alley", name: "Neon Alley", photo: "1519608487953-e999c86e7455" },
      { id: "megacity", name: "Megacity", photo: "1557515126-1bf9ada5cb93" },
      { id: "drift", name: "Violet Drift", photo: "1629935389411-1bb0ae0d1ffe" },
      { id: "street", name: "Blade Street", photo: "1541702467897-41915a07d3a7" },
      { id: "haze", name: "Synth Haze", photo: "1563089145-599997674d42" },
    ],
  },
};

export const THEME_ORDER = ["vice", "matrix", "pana", "party", "cyber"];
export const DEFAULT_THEME = "vice";

export const LIMITS = { name: 32, from: 32, msg: 140 };

export function photoUrl(design, w) {
  return U(design.photo, w);
}

export function getTheme(id) {
  return THEMES[id] || THEMES[DEFAULT_THEME];
}

export function getDesign(theme, id) {
  return theme.designs.find((d) => d.id === id) || theme.designs[0];
}
