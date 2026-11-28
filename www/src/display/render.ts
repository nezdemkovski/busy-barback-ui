import type { Element } from "@ui/lib/screen";
import { animFrame } from "./anims";
import CORNERS_JSON from "./corners.json";
import FONTS from "./fonts.json";

const CORNERS = CORNERS_JSON as Record<string, number[][]>;

type Glyph = [advance: number, width: number, rows: number[]];
type Font = { lh: number; g: Record<string, Glyph> };
const fonts = FONTS as unknown as Record<string, Font>;
const COUNTDOWN_DIGITS: Record<string, number[]> = {
  "0": [7, 5, 5, 5, 7],
  "1": [2, 3, 2, 2, 7],
  "2": [7, 4, 7, 1, 7],
  "3": [7, 4, 7, 4, 7],
  "4": [5, 5, 7, 4, 4],
  "5": [7, 1, 7, 4, 7],
  "6": [7, 1, 7, 5, 7],
  "7": [7, 4, 2, 2, 2],
  "8": [7, 5, 7, 5, 7],
  "9": [7, 5, 7, 4, 7],
};
fonts.countdown = {
  lh: 7,
  g: {
    ...Object.fromEntries(
      Object.entries(COUNTDOWN_DIGITS).map(([k, rows]) => [k, [4, 3, [0, 0, ...rows]] as Glyph]),
    ),
    ":": [2, 1, [0, 0, 0, 1, 0, 1, 0]],
    "?": [4, 3, [0, 0, 0, 0, 0, 0, 0]],
  },
};
type RGBA = [number, number, number, number];

const parseColor = (c: unknown): RGBA => {
  const m = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(String(c ?? "#FFFFFFFF"));
  if (!m) return [255, 255, 255, 1];
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, m[2] ? parseInt(m[2], 16) / 255 : 1];
};

const glyph = (f: Font, ch: string) => f.g[ch] ?? f.g["?"]!;
export const fontWidth = (text: string, font: string) => {
  const f = fonts[font] ?? fonts.small!;
  let w = 0;
  for (const ch of text) w += glyph(f, ch)[0];
  return w;
};

const anchor = (align: unknown, x: number, y: number, w: number, h: number): [number, number] => {
  const a = String(align ?? "top_left");
  if (a === "center") return [x - Math.floor(w / 2), y - Math.floor(h / 2)];
  const ax = a.endsWith("left") ? 0 : a.endsWith("right") ? w : Math.floor(w / 2);
  const ay = a.startsWith("top") ? 0 : a.startsWith("bottom") ? h : Math.floor(h / 2);
  return [x - ax, y - ay];
};

const xpmCache = new Map<string, { w: number; h: number; px: (RGBA | null)[][] }>();
function parseXpm(data: string) {
  let img = xpmCache.get(data);
  if (img) return img;
  const lines = data.split("\n");
  const [w, h, n, cpp] = lines[1]!.trim().split(/\s+/).map(Number) as [
    number,
    number,
    number,
    number,
  ];
  const pal: Record<string, RGBA | null> = {};
  for (let i = 0; i < n; i++) {
    const line = lines[2 + i]!;
    const v = line.slice(cpp).trim().split(/\s+/).pop()!;
    pal[line.slice(0, cpp)] = v === "none" ? null : parseColor(v.length === 7 ? `${v}FF` : v);
  }
  const rows = lines.slice(2 + n, 2 + n + h);
  img = {
    w,
    h,
    px: rows.map((r) =>
      Array.from({ length: w }, (_, x) => pal[r.slice(x * cpp, x * cpp + cpp)] ?? null),
    ),
  };
  xpmCache.set(data, img);
  return img;
}

const num = (v: unknown, d = 0) => (typeof v === "number" ? v : d);

const two = (n: number) => String(n).padStart(2, "0");

export function countdownText(e: Element, nowMs: number) {
  const c = e as Element & { timestamp?: string; direction?: string; show_hours?: string };
  const now = Math.floor(nowMs / 1000),
    at = Number(c.timestamp ?? 0);
  const s = Math.max(0, c.direction === "time_since" ? now - at : at - now);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  const ms = `${two(m)}:${two(s % 60)}`;
  return h > 0 || c.show_hours === "always" ? `${two(h)}:${ms}` : ms;
}

export function render(
  elements: Element[],
  {
    width = 72,
    height = 16,
    x: ox = 0,
    y: oy = 0,
    t = 0,
    side = "front",
    now = Date.now(),
  }: {
    width?: number;
    height?: number;
    x?: number;
    y?: number;
    t?: number;
    side?: string;
    now?: number;
  } = {},
) {
  const buf = new Float32Array(width * height * 3);
  const put = (dx: number, dy: number, [r, g, b, a]: RGBA, clip?: [number, number] | null) => {
    if (clip && (dx < clip[0] || dx >= clip[1])) return;
    const x = dx - ox,
      y = dy - oy;
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 3;
    buf[i] = r * a + buf[i]! * (1 - a);
    buf[i + 1] = g * a + buf[i + 1]! * (1 - a);
    buf[i + 2] = b * a + buf[i + 2]! * (1 - a);
  };
  const front = elements
    .filter((e) => (e.display ?? "front") === side)
    .map((e): Element =>
      e.type === "countdown"
        ? ({
            ...e,
            type: "text",
            font: "countdown",
            text: countdownText(e, now),
          } as unknown as Element)
        : e,
    );
  const order = front
    .map((e, i) => [e, i] as const)
    .toSorted((a, b) => num(a[0].z_index) - num(b[0].z_index) || a[1] - b[1])
    .map(([e]) => e);
  for (const e of order) {
    const x = num(e.x),
      y = num(e.y);
    const opacity = e.type === "xpmbitmap" ? num(e.opacity, 100) / 100 : 1;
    const fade = (c: RGBA): RGBA => [c[0], c[1], c[2], c[3] * opacity];
    if (e.type === "rectangle") {
      const w = num(e.width, 1),
        h = num(e.height, 1);
      const [x0, y0] = anchor(e.align, x, y, w, h);
      const cols = ((e.fill_colors as string[] | undefined) ?? ["#FFFFFFFF"]).map(parseColor);
      const r = Math.min(7, num(e.radius), Math.floor(Math.min(w, h) / 2));
      const bw = num(e.border_width);
      const corner = (table: number[][] | undefined, i: number, j: number): number | null => {
        if (r <= 0 || !table) return null;
        const n = table.length;
        const dx = Math.min(i, w - 1 - i),
          dy = Math.min(j, h - 1 - j);
        const cx = dx < n ? dx : -1,
          cy = dy < n ? dy : -1;
        if (cx < 0 || cy < 0) return null;
        return table[cy]![cx]! / 255;
      };
      const at = (k: number): RGBA =>
        cols.length < 2 ? cols[0]! : (cols[0]!.map((v, c) => v + (cols[1]![c]! - v) * k) as RGBA);
      if (e.fill !== "none") {
        const table = CORNERS[`fill${r}`];
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const cover = corner(table, i, j) ?? 1;
            if (!cover) continue;
            const k =
              e.fill === "gradient_h"
                ? w > 1
                  ? i / (w - 1)
                  : 0
                : e.fill === "gradient_v"
                  ? h > 1
                    ? j / (h - 1)
                    : 0
                  : 0;
            const c = at(k);
            put(x0 + i, y0 + j, [c[0], c[1], c[2], c[3] * cover]);
          }
      }
      if (bw > 0) {
        const bc = parseColor(e.border_color);
        const table = CORNERS[`b${Math.min(2, bw)}${r}`];
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const edge = i < bw || j < bw || i >= w - bw || j >= h - bw ? 1 : 0;
            const cover = corner(table, i, j) ?? edge;
            if (cover) put(x0 + i, y0 + j, [bc[0], bc[1], bc[2], bc[3] * cover]);
          }
      }
    } else if (e.type === "xpmbitmap") {
      const img = parseXpm(String(e.data));
      const [x0, y0] = anchor(e.align, x, y, img.w, img.h);
      img.px.forEach((row, j) => row.forEach((c, i) => c && put(x0 + i, y0 + j, fade(c))));
    } else if (e.type === "animation") {
      const name =
        "stock_path" in e && e.stock_path
          ? `stock:${e.stock_path}`
          : (/([^/]+)\.anim$/.exec("path" in e ? String(e.path) : "")?.[1] ?? "");
      const c = animFrame(name, t);
      if (!c) continue;
      const [x0, y0] = anchor(e.align, x, y, c.w, c.h);
      for (let j = 0; j < c.h; j++)
        for (let i = 0; i < c.w; i++) {
          const k = (j * c.w + i) * 4;
          if (c.px[k + 3])
            put(x0 + i, y0 + j, [c.px[k]!, c.px[k + 1]!, c.px[k + 2]!, c.px[k + 3]! / 255]);
        }
    } else if (e.type === "text") {
      const f = fonts[String(e.font)] ?? fonts.small!;
      const text = String(e.text ?? "");
      const boxW = num(e.width, fontWidth(text, String(e.font)));
      const [x0, y0] = anchor(e.align, x, y, boxW, f.lh);
      const clip: [number, number] | null = e.width !== undefined ? [x0, x0 + boxW] : null;
      const col = fade(parseColor(e.color));
      let shift = 0,
        wrap = 0;
      const full = fontWidth(text, String(e.font));
      if (e.width !== undefined && full > boxW && num(e.scroll_rate) > 0) {
        wrap = full + 3 * fontWidth(" ", String(e.font));
        const slide = (wrap / num(e.scroll_rate)) * 60000,
          p = t - num(e.scroll_start_delay);
        if (p > 0) {
          const q = p % (slide + num(e.scroll_repeat_delay));
          shift = q < slide ? Math.floor((q / slide) * wrap) : 0;
        }
      }
      for (const start of wrap ? [x0 - shift, x0 - shift + wrap] : [x0]) {
        let cx = start;
        for (const ch of text) {
          const [adv, gw, rows] = glyph(f, ch);
          rows.forEach((mask, j) => {
            for (let i = 0; i < gw; i++) if (mask & (1 << i)) put(cx + i, y0 + j, col, clip);
          });
          cx += adv;
        }
      }
    }
  }
  if (side === "back")
    for (let i = 0; i < buf.length; i += 3) {
      const level = Math.floor((0.299 * buf[i]! + 0.587 * buf[i + 1]! + 0.114 * buf[i + 2]!) / 16);
      buf[i] = buf[i + 1] = buf[i + 2] = Math.min(15, level) * 17;
    }
  return Uint8ClampedArray.from(buf, (v) => Math.round(v));
}

export function inkBox(text: string, font: string) {
  const f = fonts[font] ?? fonts.small!;
  let x = 0,
    left = Infinity,
    right = -Infinity;
  for (const ch of text) {
    const [adv, , rows] = glyph(f, ch);
    rows.forEach((mask) => {
      if (!mask) return;
      left = Math.min(left, x + 31 - Math.clz32(mask & -mask));
      right = Math.max(right, x + 32 - Math.clz32(mask));
    });
    x += adv;
  }
  const h = glyph(f, "H")[2];
  const capTop = h.findIndex((m) => m !== 0),
    capBottom = h.length - h.toReversed().findIndex((m) => m !== 0);
  return {
    left: left === Infinity ? 0 : left,
    right: right === -Infinity ? 0 : right,
    capTop,
    capBottom,
  };
}
