import { Align, aligned, id, Orientation, rect } from "./lib/elements";
import { withAlpha } from "./lib/color";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer } from "./lib/theme";

export type PagerProps = {
  count: number;
  index: number;
  x?: number;
  y?: number;
  align?: Align;
  orientation?: Orientation;
  size?: number;
  activeSize?: number;
  gap?: number;
  radius?: number;
  color?: string;
  inactiveColor?: string;
  z?: number;
  key?: string;
};

export function pager({
  count,
  index,
  x = Math.floor(grid.width / 2),
  y = Math.floor(grid.height / 2) - 1,
  align = Align.center,
  orientation = Orientation.horizontal,
  size = 2,
  activeSize = size * 2,
  gap = 2,
  radius = 0,
  color = colors.foreground,
  inactiveColor = withAlpha(color, 0.25),
  z = layer.chrome,
  key,
}: PagerProps): Element[] {
  const lengths = Array.from({ length: count }, (_, i) => (i === index ? activeSize : size));
  const total = lengths.reduce((a, b) => a + b, 0) + gap * Math.max(0, count - 1);
  let at = aligned(0, 0, total, align) + (orientation === Orientation.horizontal ? x : y);
  return lengths.map((len, i) => {
    const c = i === index ? color : inactiveColor;
    const e =
      orientation === Orientation.horizontal
        ? rect(id(key, `pip${i}`), at, y, len, size, c, z, radius ? { radius } : {})
        : rect(id(key, `pip${i}`), x, at, size, len, c, z, radius ? { radius } : {});
    at += len + gap;
    return e;
  });
}

export type SegmentBarProps = {
  count: number;
  index: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  gap?: number;
  radius?: number;
  only?: boolean;
  color?: string;
  trackColor?: string;
  z?: number;
  key?: string;
};

export function segmentBar({
  count,
  index,
  x = 0,
  y = grid.height - 1,
  width = grid.width,
  height = 1,
  gap = 1,
  radius = 0,
  only = false,
  color = colors.warning,
  trackColor = withAlpha(colors.foreground, 0.16),
  z = layer.chrome,
  key,
}: SegmentBarProps): Element[] {
  const room = width - gap * (count - 1);
  const edge = (i: number) => Math.round((i * room) / count);
  return Array.from({ length: count }, (_, i) => {
    const lit = only ? i === index : i <= index;
    return rect(
      id(key, `seg${i}`),
      x + edge(i) + i * gap,
      y,
      edge(i + 1) - edge(i),
      height,
      lit ? color : trackColor,
      z,
      radius ? { radius } : {},
    );
  });
}
