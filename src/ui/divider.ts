import { id, Orientation, rect, text, offsetOf, type Offset } from "./lib/elements";
import { withAlpha } from "./lib/color";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type DividerProps = {
  x: number;
  y: number;
  length: number;
  orientation?: Orientation;
  thickness?: number;
  color?: string;
  label?: string;
  font?: MeasuredFont;
  labelColor?: string;
  gap?: number;
  z?: number;
  labelOffset?: Offset;
  key?: string;
};

export function divider({
  x,
  y,
  length,
  orientation = Orientation.horizontal,
  thickness = 1,
  color = withAlpha(colors.foreground, 0.25),
  label,
  font = typography.body,
  labelColor = colors.foreground,
  gap = 4,
  labelOffset,
  z = layer.content,
  key,
}: DividerProps): Element[] {
  if (orientation === Orientation.vertical)
    return [rect(id(key, "divider"), x, y, thickness, length, color, z)];
  if (!label) return [rect(id(key, "divider"), x, y, length, thickness, color, z)];
  const ink = inkBox(label, font);
  const lx = x + Math.floor((length - ink.width) / 2);
  const ty = y + Math.floor(thickness / 2) - Math.floor(ink.capHeight / 2) - ink.capTop;
  return [
    rect(id(key, "divider.left"), x, y, lx - gap - x, thickness, color, z),
    text(
      id(key, "divider.label"),
      label,
      font,
      labelColor,
      lx - ink.left + offsetOf(labelOffset).dx,
      ty + offsetOf(labelOffset).dy,
      z,
    ),
    rect(
      id(key, "divider.right"),
      lx + ink.width + gap,
      y,
      x + length - (lx + ink.width + gap),
      thickness,
      color,
      z,
    ),
  ];
}
