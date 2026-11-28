import { mix, shade } from "./lib/color";
import { bitmap, id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

export const Curve = { linear: "linear", step: "step" } as const;
export type Curve = (typeof Curve)[keyof typeof Curve];

export type SparkSeries = { values: number[]; color?: string; fillColor?: string | null };

export type SparklineProps = {
  values: number[];
  x?: number;
  y: number;
  width?: number;
  height: number;
  color?: string;
  fillColor?: string | null;
  fillTo?: string;
  series?: SparkSeries[];
  stacked?: boolean;
  expand?: boolean;
  curve?: Curve;
  dots?: boolean;
  dotColor?: string;
  cursor?: number;
  cursorColor?: string;
  reference?: number;
  referenceColor?: string;
  min?: number;
  max?: number;
  z?: number;
  key?: string;
};

function resample(values: number[], n: number, curve: Curve): number[] {
  if (values.length === 0) return [];
  if (values.length === 1) return Array.from({ length: n }, () => values[0]!);
  return Array.from({ length: n }, (_, i) => {
    const p = (i * (values.length - 1)) / (n - 1 || 1),
      k = Math.floor(p);
    const a = values[k]!,
      b = values[Math.min(k + 1, values.length - 1)]!;
    return curve === Curve.step ? (p - k > 0.5 ? b : a) : a + (b - a) * (p - k);
  });
}

const GRADIENT_STEPS = 8;

function dot(img: ReturnType<typeof pixels>, x: number, y: number, c: string) {
  img.set(x, y, c);
  img.set(x - 1, y, c);
  img.set(x + 1, y, c);
  img.set(x, y - 1, c);
  img.set(x, y + 1, c);
}

export const pointX = (index: number, count: number, width: number) =>
  Math.round((index * (width - 1)) / (count - 1 || 1));

export function sparkline({
  values,
  x = 0,
  y,
  width = grid.width,
  height,
  color = colors.success,
  fillColor = shade(color, 0.7),
  fillTo,
  series = [],
  stacked = false,
  expand = false,
  curve = Curve.linear,
  dots = false,
  dotColor,
  cursor,
  cursorColor = colors.foreground,
  reference,
  referenceColor = colors.muted,
  min,
  max,
  z = layer.content,
  key,
}: SparklineProps): Element {
  const all: SparkSeries[] = [{ values, color, fillColor }, ...series];
  const layers = all.map((s) => resample(s.values, width, curve));
  if (stacked)
    for (let i = 0; i < width; i++) {
      let sum = 0;
      for (const l of layers) l[i] = sum += l[i]!;
      if (expand && sum) for (const l of layers) l[i] = l[i]! / sum;
    }
  const flat = layers.flat();
  const lo = min ?? (stacked ? Math.min(0, ...flat) : Math.min(...flat)),
    hi = max ?? (expand ? 1 : Math.max(...flat));
  const rowOf = (v: number) =>
    Math.max(0, Math.min(height - 1, Math.round((height - 1) * (1 - (v - lo) / (hi - lo || 1)))));
  const tops = layers.map((l) => l.map(rowOf));
  const img = pixels(width, height);
  const fillAt = (c: string, row: number) =>
    fillTo
      ? mix(c, fillTo, Math.round((row / (height - 1 || 1)) * GRADIENT_STEPS) / GRADIENT_STEPS)
      : c;

  all.forEach((s, k) => {
    const fill = s.fillColor === undefined ? shade(s.color ?? color, 0.7) : s.fillColor;
    if (!fill) return;
    for (let i = 0; i < width; i++) {
      const top = tops[k]![i]!;
      const bottom = stacked && k > 0 ? tops[k - 1]![i]! : height;
      for (let r = top + 1; r < bottom; r++) img.set(i, r, fillAt(fill, r));
    }
  });
  if (reference !== undefined) {
    const r = rowOf(reference);
    for (let i = 0; i < width; i += 2) img.set(i, r, referenceColor);
  }
  all.forEach((s, k) => {
    const c = s.color ?? color,
      t = tops[k]!;
    t.forEach((top, i) => {
      const prev = t[i - 1] ?? top;
      img.rect(i, Math.min(top, prev), 1, Math.abs(top - prev) + 1, c);
    });
    if (dots)
      s.values.forEach((_, j) => {
        const px = pointX(j, s.values.length, width),
          py = t[px]!;
        dot(img, px, py, dotColor ?? c);
      });
  });
  if (cursor !== undefined && values.length) {
    const cx = pointX(Math.max(0, Math.min(values.length - 1, cursor)), values.length, width);
    img.rect(cx, 0, 1, height, cursorColor);
    const cy = tops[0]![cx]!;
    dot(img, cx, cy, cursorColor);
  }
  return bitmap(id(key, "sparkline"), img.xpm(), x, y, z);
}
