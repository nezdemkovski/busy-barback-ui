import { Font, id, Side, text } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { chart, color as colors, grid, layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

const TAU = Math.PI * 2;

const turnOf = (dx: number, dy: number) => {
  const a = Math.atan2(dx, -dy) / TAU;
  return a < 0 ? a + 1 : a;
};

function disk(size: number, hole: number, paint: (turn: number) => string | null) {
  const img = pixels(size, size);
  const c = (size - 1) / 2,
    outer = size / 2,
    inner = hole;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const dx = i - c,
        dy = j - c;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > outer - 0.25 || d < inner) continue;
      const p = paint(turnOf(dx, dy));
      if (p) img.set(i, j, p);
    }
  return img.xpm();
}

const sideOf = (side: Side) => (side === Side.back ? { display: Side.back } : {});

export type RingGaugeProps = {
  value: number;
  x?: number;
  y?: number;
  size?: number;
  thickness?: number;
  label?: string;
  font?: MeasuredFont;
  color?: string;
  trackColor?: string;
  labelColor?: string;
  side?: Side;
  z?: number;
  key?: string;
};

export function ringGauge({
  value,
  x = grid.picture.x,
  y = grid.picture.y,
  size = grid.picture.size,
  thickness = 2,
  label,
  font = Font.tiny,
  color = colors.success,
  trackColor = colors.track,
  labelColor = colors.foreground,
  side = Side.front,
  z = layer.picture,
  key,
}: RingGaugeProps): Element[] {
  const v = Math.max(0, Math.min(1, value));
  const data = disk(size, size / 2 - thickness, (turn) => (turn < v ? color : trackColor));
  const els: Element[] = [
    { id: id(key, "ring"), type: "xpmbitmap", data, x, y, z_index: z, ...sideOf(side) },
  ];
  if (label) {
    const box = inkBox(label, font);
    const t = text(
      id(key, "ring.label"),
      label,
      font,
      labelColor,
      x + Math.floor((size - box.width) / 2) - box.left,
      y + Math.floor((size - box.capHeight) / 2) - box.capTop,
      z + 1,
    );
    els.push(side === Side.back ? { ...t, display: Side.back } : t);
  }
  return els;
}

export type PieProps = {
  values: number[];
  x?: number;
  y?: number;
  size?: number;
  hole?: number;
  colors?: string[];
  gapColor?: string | null;
  start?: number;
  side?: Side;
  z?: number;
  key?: string;
};

export function pie({
  values,
  x = grid.picture.x,
  y = grid.picture.y,
  size = grid.picture.size,
  hole = 0,
  colors: palette = chart,
  gapColor = null,
  start = 0,
  side = Side.front,
  z = layer.picture,
  key,
}: PieProps): Element[] {
  const total = values.reduce((a, b) => a + Math.max(0, b), 0) || 1;
  const bounds: number[] = [];
  let sum = 0;
  for (const v of values) bounds.push((sum += Math.max(0, v) / total));
  const slack = gapColor ? 0.5 / (Math.PI * size) : 0;
  const data = disk(size, hole, (turn) => {
    const t = (turn - start + 1) % 1;
    const k = bounds.findIndex((b) => t < b);
    const i = k < 0 ? values.length - 1 : k;
    const from = i ? bounds[i - 1]! : 0;
    if (gapColor && values.length > 1 && (t - from < slack * 2 || bounds[i]! - t < slack))
      return gapColor;
    return palette[i % palette.length]!;
  });
  return [{ id: id(key, "pie"), type: "xpmbitmap", data, x, y, z_index: z, ...sideOf(side) }];
}
