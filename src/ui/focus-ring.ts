import { id, rect } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type FocusRingProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  thickness?: number;
  radius?: number;
  z?: number;
  key?: string;
};

export const focusRing = ({
  x,
  y,
  width,
  height,
  color = colors.warning,
  thickness = 1,
  radius = 2,
  z = layer.chrome,
  key,
}: FocusRingProps): Element =>
  rect(id(key, "focus"), x, y, width, height, "#00000000", z, {
    fill: "none",
    border_width: thickness,
    border_color: color,
    ...(radius ? { radius } : {}),
  });

export function ringAround(
  label: string,
  x: number,
  y: number,
  { font = typography.body as MeasuredFont, padding = 2, thickness = 1 } = {},
) {
  const ink = inkBox(label, font);
  const out = padding + thickness;
  return {
    x: x + ink.left - out,
    y: y + ink.capTop - out,
    width: ink.width + 2 * out,
    height: ink.capHeight + 2 * out,
  };
}
