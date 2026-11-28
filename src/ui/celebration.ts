import { withAlpha } from "./lib/color";
import { id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

export const PARTY = [colors.warning, colors.info, colors.success, colors.error, "#C78BFFFF"];

const rand = (n: number, salt: number) => {
  const v = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const ease = (p: number) => 1 - (1 - p) * (1 - p);

function picture(
  key: string | undefined,
  name: string,
  x: number,
  y: number,
  data: string | null,
  z: number,
): Element[] {
  return data ? [{ id: id(key, name), type: "xpmbitmap", data, x, y, z_index: z }] : [];
}

export type BurstProps = {
  t: number;
  x?: number;
  y?: number;
  radius?: number;
  count?: number;
  duration?: number;
  colors?: string[];
  seed?: number;
  z?: number;
  key?: string;
};

export function burst({
  t,
  x = Math.floor(grid.width / 2),
  y = Math.floor(grid.height / 2),
  radius = 12,
  count = 12,
  duration = 1200,
  colors: palette = PARTY,
  seed = 1,
  z = layer.overlay,
  key,
}: BurstProps): Element[] {
  if (t < 0 || t >= duration) return [];
  const p = t / duration;
  const left = Math.max(0, x - radius),
    top = Math.max(0, y - radius);
  const w = Math.min(grid.width, x + radius + 1) - left,
    h = Math.min(grid.height, y + radius + 1) - top;
  if (w <= 0 || h <= 0) return [];
  const px = pixels(w, h);
  const ox = x - radius - left,
    oy = y - radius - top;
  let any = false;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand(i, seed) * 0.5;
    const reach = radius * (0.6 + 0.4 * rand(i, seed + 1));
    const d = reach * ease(p);
    const fall = 3 * p * p;
    const c = palette[i % palette.length]!;
    const head = [
      ox + Math.round(radius + Math.cos(angle) * d),
      oy + Math.round(radius + Math.sin(angle) * d + fall),
    ];
    const tail = [
      ox + Math.round(radius + Math.cos(angle) * d * 0.6),
      oy + Math.round(radius + Math.sin(angle) * d * 0.6 + fall),
    ];
    if (p < 0.8) px.line(tail[0]!, tail[1]!, head[0]!, head[1]!, withAlpha(c, 1));
    else if (Math.floor(t / 80) % 2 === i % 2) px.set(head[0]!, head[1]!, c);
    any = true;
  }
  return picture(key, "burst", left, top, any ? px.xpm() : null, z);
}

export type SparklesProps = {
  t: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  count?: number;
  period?: number;
  colors?: string[];
  seed?: number;
  z?: number;
  key?: string;
};

export function sparkles({
  t,
  x = 0,
  y = 0,
  width = grid.width,
  height = grid.height,
  count = 6,
  period = 900,
  colors: palette = [colors.foreground, colors.warning],
  seed = 1,
  z = layer.overlay,
  key,
}: SparklesProps): Element[] {
  const px = pixels(width, height);
  for (let i = 0; i < count; i++) {
    const cycle = Math.floor((t + rand(i, seed) * period) / period);
    const phase = ((t + rand(i, seed) * period) % period) / period;
    const sx = 1 + Math.floor(rand(i * 31 + cycle, seed) * (width - 2));
    const sy = 1 + Math.floor(rand(i * 17 + cycle, seed + 2) * (height - 2));
    const c = palette[i % palette.length]!;
    if (phase < 0.5) px.set(sx, sy, c);
    if (phase >= 0.15 && phase < 0.35) {
      px.set(sx - 1, sy, c);
      px.set(sx + 1, sy, c);
      px.set(sx, sy - 1, c);
      px.set(sx, sy + 1, c);
    }
  }
  return picture(key, "sparkles", x, y, px.xpm(), z);
}

export type ConfettiProps = {
  t: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  count?: number;
  duration?: number;
  colors?: string[];
  seed?: number;
  z?: number;
  key?: string;
};

export function confetti({
  t,
  x = 0,
  y = 0,
  width = grid.width,
  height = grid.height,
  count = 24,
  duration = 2000,
  colors: palette = PARTY,
  seed = 1,
  z = layer.overlay,
  key,
}: ConfettiProps): Element[] {
  if (t < 0 || t >= duration) return [];
  const px = pixels(width, height);
  for (let i = 0; i < count; i++) {
    const start = rand(i, seed) * duration * 0.5;
    const fallFor = duration * (0.35 + 0.15 * rand(i, seed + 3));
    const p = (t - start) / fallFor;
    if (p < 0 || p >= 1) continue;
    const cx = Math.floor(rand(i, seed + 1) * width) + Math.round(Math.sin(t / 150 + i) * 1.2);
    const cy = Math.floor(p * (height + 2)) - 1;
    const c = palette[i % palette.length]!;
    px.set(cx, cy, c);
    if (Math.floor(t / 120 + i) % 2) px.set(cx + 1, cy, c);
  }
  return picture(key, "confetti", x, y, px.xpm(), z);
}
