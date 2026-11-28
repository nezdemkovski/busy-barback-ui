import { id } from "./lib/elements";
import type { Element } from "./lib/screen";
import { color as colors, layer } from "./lib/theme";

export const Fill = {
  solid: "solid",
  horizontal: "gradient_h",
  vertical: "gradient_v",
  none: "none",
} as const;
export type Fill = (typeof Fill)[keyof typeof Fill];

export type BoxProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  to?: string;
  fill?: Fill;
  borderWidth?: number;
  borderColor?: string;
  radius?: number;
  z?: number;
  key?: string;
};

export const box = ({
  x,
  y,
  width,
  height,
  color = colors.empty,
  to,
  fill = to ? Fill.horizontal : Fill.solid,
  borderWidth = 0,
  borderColor = colors.foreground,
  radius = 0,
  z = layer.content,
  key,
}: BoxProps): Element => ({
  id: id(key, "box"),
  type: "rectangle",
  x,
  y,
  width: Math.max(1, width),
  height: Math.max(1, height),
  fill,
  fill_colors: to ? [color, to] : [color],
  border_width: borderWidth,
  ...(borderWidth ? { border_color: borderColor } : {}),
  ...(radius ? { radius } : {}),
  z_index: z,
});
