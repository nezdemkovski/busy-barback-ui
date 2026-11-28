import { Align, id, Side, type Offset, offsetOf } from "./lib/elements";
import { GLYPH_ROWS, GLYPHS } from "./lib/glyphs";
import type { Element } from "./lib/screen";
import { color as colors, layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

const CAP_TOP = 2;
const CAP_ROWS = GLYPH_ROWS - CAP_TOP;

type Glyph = { advance: number; width: number; rows: number[] };
const glyphs = new Map<string, Glyph>();

function glyph(ch: string): Glyph {
  const known = glyphs.get(ch);
  if (known) return known;
  const code = GLYPHS[ch] ?? GLYPHS["?"]!;
  const rows: number[] = [];
  for (let r = CAP_TOP; r < GLYPH_ROWS; r++)
    rows.push(parseInt(code.slice(2 + r * 3, 5 + r * 3), 16));
  const g = { advance: parseInt(code[0]!, 36), width: parseInt(code[1]!, 36), rows };
  glyphs.set(ch, g);
  return g;
}

const cache = new Map<string, string>();
const CACHE_SIZE = 24;

function render(g: Glyph, scale: number, fill: string, outline: string | undefined): string {
  const o = outline ? 1 : 0;
  const w = g.width * scale + 2 * o,
    h = CAP_ROWS * scale + 2 * o;
  const ink = (x: number, y: number) => {
    const gx = Math.floor((x - o) / scale),
      gy = Math.floor((y - o) / scale);
    return x >= o && y >= o && gx < g.width && gy < CAP_ROWS && ((g.rows[gy]! >> gx) & 1) === 1;
  };
  const px = pixels(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (ink(x, y)) px.set(x, y, fill);
      else if (
        outline &&
        (ink(x - 1, y) ||
          ink(x + 1, y) ||
          ink(x, y - 1) ||
          ink(x, y + 1) ||
          ink(x - 1, y - 1) ||
          ink(x + 1, y - 1) ||
          ink(x - 1, y + 1) ||
          ink(x + 1, y + 1))
      )
        px.set(x, y, outline);
    }
  return px.xpm();
}

function piece(ch: string, scale: number, fill: string, outline: string | undefined) {
  const k = `${ch}|${scale}|${fill}|${outline ?? ""}`;
  let data = cache.get(k);
  if (data === undefined) {
    if (cache.size >= CACHE_SIZE) cache.clear();
    data = render(glyph(ch), scale, fill, outline);
    cache.set(k, data);
  }
  return data;
}

export function bigTextSize(value: string, scale = 1, spacing?: number) {
  let width = 0,
    x = 0;
  for (const ch of value) {
    const g = glyph(ch);
    const gap = spacing === undefined ? (g.advance - g.width) * scale : spacing;
    if (g.width && g.rows.some(Boolean)) width = x + g.width * scale;
    x += g.width * scale + gap;
  }
  return { width, height: CAP_ROWS * scale };
}

export type BigTextProps = {
  text: string;
  x?: number;
  y?: number;
  scale?: number;
  align?: Align;
  spacing?: number;
  color?: string;
  outlineColor?: string;
  side?: Side;
  offset?: Offset;
  z?: number;
  key?: string;
};

export function bigText({
  text: value,
  x = 0,
  y = 0,
  scale = 1,
  align = Align.start,
  spacing,
  color = colors.foreground,
  outlineColor,
  side = Side.front,
  offset,
  z = layer.content,
  key,
}: BigTextProps): Element[] {
  const { width } = bigTextSize(value, scale, spacing);
  const o = outlineColor ? 1 : 0;
  const { dx, dy } = offsetOf(offset);
  let left =
    (align === Align.end ? x - width : align === Align.center ? x - Math.floor(width / 2) : x) + dx;
  const els: Element[] = [];
  let i = 0;
  for (const ch of value) {
    const g = glyph(ch);
    if (g.width && g.rows.some(Boolean))
      els.push({
        id: id(key, `big${i}`),
        type: "xpmbitmap",
        data: piece(ch, scale, color, outlineColor),
        x: left - o,
        y: y + dy - o,
        z_index: z,
        ...(side === Side.back ? { display: Side.back } : {}),
      });
    left += g.width * scale + (spacing === undefined ? (g.advance - g.width) * scale : spacing);
    i++;
  }
  return els;
}
