import * as THREE from "three";

export const RASHI_DEVA = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"];
export const NAK_DEVA = [
  "अश्विनी",
  "भरणी",
  "कृत्तिका",
  "रोहिणी",
  "मृगशिरा",
  "आर्द्रा",
  "पुनर्वसु",
  "पुष्य",
  "आश्लेषा",
  "मघा",
  "पूर्वफल्गुनी",
  "उत्तरफल्गुनी",
  "हस्त",
  "चित्रा",
  "स्वाती",
  "विशाखा",
  "अनुराधा",
  "ज्येष्ठा",
  "मूल",
  "पूर्वाषाढा",
  "उत्तराषाढा",
  "श्रवण",
  "धनिष्ठा",
  "शतभिषा",
  "पूर्वभाद्रपदा",
  "उत्तरभाद्रपदा",
  "रेवती",
];

const INK = "#20160a";

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

export function texture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function fit(g: CanvasRenderingContext2D, text: string, font: string, size: number, max: number) {
  g.font = `${size}px ${font}`;
  const w = g.measureText(text).width;
  if (w > max) g.font = `${(size * max) / w}px ${font}`;
}

/** Lathe-turned brass: fine concentric variation, used as a roughness map. */
export function turnedBrass() {
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = "#8a8a8a";
  g.fillRect(0, 0, 1024, 1024);
  for (let r = 1; r < 724; r += 1.5) {
    const v = 122 + Math.random() * 34;
    g.strokeStyle = `rgba(${v},${v},${v},0.55)`;
    g.lineWidth = 1 + Math.random() * 1.5;
    g.beginPath();
    g.arc(512, 512, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * 1024,
      y = Math.random() * 1024,
      r = 8 + Math.random() * 50;
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, "rgba(220,220,220,0.16)");
    s.addColorStop(1, "rgba(220,220,220,0)");
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return texture(c, false);
}

/** Engraving for the back plate: 27 nakshatras and a 360 degree limb. Ink on white, multiplied into the brass. */
export function engravedPlate(size: number, radius: number, font: string, names: string[]) {
  const [c, g] = canvas(size, size);
  const k = size / (radius * 2);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, size, size);
  g.translate(size / 2, size / 2);
  g.strokeStyle = g.fillStyle = INK;
  const ring = (r: number, w: number) => {
    g.lineWidth = w * k;
    g.beginPath();
    g.arc(0, 0, r * k, 0, Math.PI * 2);
    g.stroke();
  };
  [3.36, 3.82, 3.86, 4.0].forEach((r) => ring(r, 0.014));
  for (let d = 0; d < 360; d++) {
    const a = -THREE.MathUtils.degToRad(120 - d);
    const inner = d % 30 === 0 ? 3.82 : d % 5 === 0 ? 3.88 : 3.94;
    g.lineWidth = (d % 5 ? 0.007 : 0.014) * k;
    g.beginPath();
    g.moveTo(Math.cos(a) * inner * k, Math.sin(a) * inner * k);
    g.lineTo(Math.cos(a) * 4 * k, Math.sin(a) * 4 * k);
    g.stroke();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  names.forEach((name, i) => {
    const edge = -THREE.MathUtils.degToRad(120 - (i * 360) / 27);
    g.lineWidth = 0.014 * k;
    g.beginPath();
    g.moveTo(Math.cos(edge) * 3.36 * k, Math.sin(edge) * 3.36 * k);
    g.lineTo(Math.cos(edge) * 3.82 * k, Math.sin(edge) * 3.82 * k);
    g.stroke();
    g.save();
    g.rotate(edge + Math.PI / 27 + Math.PI / 2);
    g.translate(0, -3.58 * k);
    fit(g, name, font, 0.25 * k, 0.72 * k);
    g.fillText(name, 0, 0);
    g.restore();
  });
  return texture(c);
}

/** Peacock enamel for the centre, with one brass line per orbit and the twelve sign divisions. */
export function enamelDisc(radius: number, tracks: number[]) {
  const [c, g] = canvas(1536, 1536);
  const k = 768 / radius;
  const wash = g.createRadialGradient(768, 768, 0, 768, 768, 768);
  wash.addColorStop(0, "#1d7479");
  wash.addColorStop(0.6, "#0f4f59");
  wash.addColorStop(1, "#08333e");
  g.fillStyle = wash;
  g.fillRect(0, 0, 1536, 1536);
  g.translate(768, 768);
  g.strokeStyle = "rgba(226,188,104,0.3)";
  g.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.beginPath();
    g.moveTo(Math.cos(a) * 0.4 * k, Math.sin(a) * 0.4 * k);
    g.lineTo(Math.cos(a) * 768, Math.sin(a) * 768);
    g.stroke();
  }
  g.strokeStyle = "rgba(236,200,118,0.85)";
  g.lineWidth = 3.5;
  for (const r of tracks) {
    g.beginPath();
    g.arc(0, 0, r * k, 0, Math.PI * 2);
    g.stroke();
  }
  return texture(c);
}

export function label(lines: { text: string; size: number; color?: string }[], w: number, h: number, font: string) {
  const [c, g] = canvas(w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const total = lines.reduce((s, l) => s + l.size * 1.25, 0);
  let y = (h - total) / 2;
  for (const l of lines) {
    g.fillStyle = l.color ?? INK;
    fit(g, l.text, font, l.size, w * 0.96);
    g.fillText(l.text, w / 2, y + l.size * 0.65);
    y += l.size * 1.25;
  }
  return texture(c);
}

/** Breaks text into lines no wider than `max` at the current font. */
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && g.measureText(longer).width > max) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return [...lines, line];
}

/** The reverse of a leaf, filled with text at the largest size that fits between the cord holes. */
export function palmLeafBack(text: string, font: string) {
  const leaf = palmLeaf((g) => {
    let size = 84,
      lines: string[];
    do {
      size -= 2;
      g.font = `${size}px ${font}`;
      lines = wrap(g, text, 1180);
    } while (lines.length * size * 1.22 > 270 && size > 20);
    lines.forEach((line, i) => g.fillText(line, 1024, 170 + (i - (lines.length - 1) / 2) * size * 1.22));
  });
  // The leaf turns over top to bottom, so its reverse is stored upside down.
  leaf.flipY = false;
  return leaf;
}

export const palmLeafFront = (title: string, sub: string, font: string) =>
  palmLeaf((g) => {
    fit(g, title, font, 128, 1050);
    g.fillText(title, 1024, 138);
    fit(g, sub, font, 60, 1050);
    g.fillText(sub, 1024, 248);
  });

/** A dried palm leaf with parallel veins and two cord holes. */
function palmLeaf(engrave: (g: CanvasRenderingContext2D) => void) {
  const [c, g] = canvas(2048, 340);
  const base = g.createLinearGradient(0, 0, 0, 340);
  base.addColorStop(0, "#b99a5c");
  base.addColorStop(0.45, "#e2ca8e");
  base.addColorStop(0.55, "#dcc283");
  base.addColorStop(1, "#ae8d50");
  g.fillStyle = base;
  g.fillRect(0, 0, 2048, 340);
  for (let y = 0; y < 340; y += 3) {
    g.strokeStyle = `rgba(${Math.random() > 0.5 ? "70,42,14" : "240,214,150"},${Math.random() * 0.22})`;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(700, y + Math.random() * 6 - 3, 1400, y + Math.random() * 6 - 3, 2048, y);
    g.stroke();
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 2048,
      y = Math.random() * 340,
      r = 4 + Math.random() * 40;
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, "rgba(92,58,20,0.2)");
    s.addColorStop(1, "rgba(92,58,20,0)");
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = INK;
  g.textBaseline = "middle";
  g.textAlign = "center";
  engrave(g);
  g.globalCompositeOperation = "destination-out";
  for (const x of [380, 1668]) {
    g.beginPath();
    g.arc(x, 170, 24, 0, Math.PI * 2);
    g.fill();
  }
  // Worn outline: narrow towards both ends, with small nicks along the edges.
  const edge = (x: number) =>
    8 + 62 * Math.abs(x / 1024 - 1) ** 5 + Math.random() * 5 + (Math.random() > 0.96 ? Math.random() * 16 : 0);
  g.globalCompositeOperation = "destination-in";
  g.beginPath();
  g.moveTo(6, 170);
  for (let x = 10; x <= 2038; x += 12) g.lineTo(x, edge(x));
  g.lineTo(2042, 170);
  for (let x = 2038; x >= 10; x -= 12) g.lineTo(x, 340 - edge(x));
  g.closePath();
  g.fill();
  return texture(c);
}
