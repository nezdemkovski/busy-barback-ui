import { Canvas, mix } from "@anims/canvas";
import { Status } from "@ui/lib/theme";

function xpm(c: Canvas): string {
  const keys = new Map<string, string>();
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const rows: string[] = [];
  for (let y = 0; y < c.h; y++) {
    let row = "";
    for (let x = 0; x < c.w; x++) {
      const k = (y * c.w + x) * 4;
      if (!c.px[k + 3]) {
        row += ".";
        continue;
      }
      const hex = `#${[0, 1, 2].map((i) => c.px[k + i]!.toString(16).padStart(2, "0")).join("")}`;
      if (!keys.has(hex)) keys.set(hex, CH[keys.size]!);
      row += keys.get(hex);
    }
    rows.push(row);
  }
  return [
    "! XPM2",
    `${c.w} ${c.h} ${keys.size + 1} 1`,
    ". c none",
    ...[...keys].map(([hex, k]) => `${k} c ${hex}`),
    ...rows,
  ].join("\n");
}

function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function face(name: string): Canvas {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = seeded(h);
  const pick = <T>(list: T[]) => list[Math.floor(r() * list.length)]!;
  const bg = pick(["#2E4057", "#4B2E57", "#2E5746", "#57402E", "#1F3A5F", "#5F1F3A"]);
  const skin = pick(["#F2C9A0", "#D9A27A", "#A8714A", "#F5D6C0"]);
  const hair = pick(["#2B1B12", "#6B3E1E", "#D9B54A", "#C4472F", "#1E1E2A", "#8C8C99"]);
  const c = new Canvas(14, 14);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) c.set(x, y, mix(bg, "#000000", y / 30));
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++) {
      const dx = x - 6.5,
        dy = y - 6;
      if ((dx * dx) / 18 + (dy * dy) / 24 <= 1)
        c.set(x, y, x > 9 ? mix(skin, "#000000", 0.25) : skin);
    }
  c.rect(2, 12, 10, 2, mix(bg, "#FFFFFF", 0.3));
  const long = r() > 0.5;
  for (let x = 1; x < 13; x++)
    for (let y = 0; y < (long ? 6 : 4); y++)
      if ((x - 6.5) ** 2 / 30 + (y - 3) ** 2 / 10 <= 1 && (y < 3 || x < 3 || x > 10))
        c.set(x, y, hair);
  c.set(4, 6, "#1A1A1A");
  c.set(9, 6, "#1A1A1A");
  c.rect(5, 9, 4, 1, mix(skin, "#8A3A3A", 0.5));
  return c;
}

function half(c: Canvas): Canvas {
  const s = new Canvas(7, 7);
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 7; x++) {
      const k = (y * 2 * c.w + x * 2) * 4;
      s.px.set(c.px.subarray(k, k + 4), (y * 7 + x) * 4);
    }
  return s;
}

export type Person = {
  name: string;
  status: Status;
  activity: string;
  avatar: string;
  face: string;
};

const people: [string, Status, string][] = [
  ["Mira", Status.active, "Playing Factorio"],
  ["kotik", Status.active, "Playing Dota 2"],
  ["Rex", Status.online, "Online"],
  ["lena", Status.away, "Away"],
  ["dmitry", Status.busy, "In a meeting"],
  ["xX_TheVeryLongGamerTag_Xx", Status.active, "The Elder Scrolls V: Skyrim Special Edition"],
];

export const PEOPLE: Person[] = people.map(([name, status, activity]) => {
  const c = face(name);
  return { name, status, activity, avatar: xpm(c), face: xpm(half(c)) };
});
export const [MIRA, KOTIK, REX, LENA, DMITRY, LONG] = PEOPLE as [
  Person,
  Person,
  Person,
  Person,
  Person,
  Person,
];
