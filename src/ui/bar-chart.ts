import { id, offsetOf, Orientation, rect, type Offset } from "./lib/elements";
import type { Element } from "./lib/screen";
import { chart, color as colors, layer } from "./lib/theme";

export const BarLayout = { stacked: "stacked", grouped: "grouped" } as const;
export type BarLayout = (typeof BarLayout)[keyof typeof BarLayout];

export type BarChartProps = {
  values: (number | number[])[];
  x: number;
  y: number;
  height: number;
  orientation?: Orientation;
  layout?: BarLayout;
  barWidth?: number;
  gap?: number;
  groupGap?: number;
  radius?: number;
  color?: string | ((value: number, index: number) => string);
  colors?: string[];
  negativeColor?: string;
  baselineColor?: string | null;
  min?: number;
  max?: number;
  selected?: number;
  pinColor?: string;
  pinWidth?: number;
  pinOffset?: Offset;
  z?: number;
  key?: string;
};

const parts = (v: number | number[]) => (Array.isArray(v) ? v : [v]);

export function barChart({
  values,
  x,
  y,
  height,
  orientation = Orientation.vertical,
  layout = BarLayout.stacked,
  barWidth = 2,
  gap = 1,
  groupGap = 0,
  radius = 0,
  color = colors.success,
  colors: palette = chart,
  negativeColor = colors.error,
  baselineColor = null,
  min,
  max,
  selected,
  pinColor = colors.foreground,
  pinWidth = barWidth % 2 === 0 ? 2 : 1,
  pinOffset,
  z = layer.content,
  key,
}: BarChartProps): Element[] {
  const grouped = layout === BarLayout.grouped;
  const ends = values.flatMap((v) => {
    const p = parts(v);
    if (grouped) return p;
    let up = 0,
      down = 0;
    for (const n of p) {
      if (n >= 0) up += n;
      else down += n;
    }
    return [up, down];
  });
  const lo = min ?? Math.min(0, ...ends),
    hi = max ?? Math.max(0, ...ends);
  const span = hi - lo || 1;
  const at = (v: number) => Math.round(((Math.max(lo, Math.min(hi, v)) - lo) / span) * height);
  const zero = at(0);
  const vertical = orientation === Orientation.vertical;
  const slot = (n: number) => (grouped ? n * barWidth + (n - 1) * groupGap : barWidth);
  const els: Element[] = [];
  const place = (name: string, along: number, from: number, to: number, w: number, c: string) => {
    const a = Math.min(from, to),
      len = Math.max(1, Math.abs(to - from));
    const extra = radius ? { radius } : {};
    els.push(
      vertical
        ? rect(id(key, name), x + along, y + height - a - len, w, len, c, z, extra)
        : rect(id(key, name), x + a, y + along, len, w, c, z, extra),
    );
  };
  let along = 0;
  const starts: number[] = [];
  values.forEach((v, i) => {
    const p = parts(v),
      multi = Array.isArray(v);
    starts.push(along);
    let up = 0,
      down = 0;
    p.forEach((n, j) => {
      const c = multi
        ? palette[j % palette.length]!
        : n < 0 && typeof color !== "function"
          ? negativeColor
          : typeof color === "function"
            ? color(n, i)
            : color;
      const name = multi ? `bar${i}.${j}` : `bar${i}`;
      if (grouped && multi) {
        place(name, along + j * (barWidth + groupGap), zero, at(n), barWidth, c);
        return;
      }
      const base = n >= 0 ? up : down;
      if (n >= 0) up += n;
      else down += n;
      place(name, along, at(base), at(base + n), barWidth, c);
    });
    along += slot(multi ? p.length : 1) + gap;
  });
  const total = along - gap;
  if (baselineColor && lo < 0)
    els.push(
      vertical
        ? rect(id(key, "baseline"), x, y + height - zero, total, 1, baselineColor, z + 1)
        : rect(id(key, "baseline"), x + zero, y, 1, total, baselineColor, z + 1),
    );
  if (selected !== undefined && selected >= 0 && selected < values.length) {
    const w = slot(
      Array.isArray(values[selected]) && grouped ? parts(values[selected]!).length : 1,
    );
    const { dx, dy } = offsetOf(pinOffset);
    const p = starts[selected]! + Math.floor((w - pinWidth) / 2);
    els.push(
      vertical
        ? rect(id(key, "pin"), x + p + dx, y + dy, pinWidth, height, pinColor, z + 1)
        : rect(id(key, "pin"), x + dx, y + p + dy, height, pinWidth, pinColor, z + 1),
    );
  }
  return els;
}
