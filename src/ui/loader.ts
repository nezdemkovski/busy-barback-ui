import { id, text, offsetOf, type Offset } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer, typography } from "./lib/theme";

export const STOCK_SPINNER = "shared/spinner_front_8x8.anim";
export const SPINNER_SIZE = 8;

export type LoaderProps = {
  x?: number;
  y?: number;
  text?: string;
  font?: MeasuredFont;
  color?: string;
  gap?: number;
  z?: number;
  textOffset?: Offset;
  key?: string;
};

export function loader({
  x = 1,
  y = Math.floor((grid.height - SPINNER_SIZE) / 2),
  text: label,
  font = typography.body,
  color = colors.foreground,
  gap = 3,
  textOffset,
  z = layer.content,
  key,
}: LoaderProps): Element[] {
  const els: Element[] = [
    {
      id: id(key, "loader.spinner"),
      type: "animation",
      stock_path: STOCK_SPINNER,
      loop: true,
      x,
      y,
      z_index: z,
    },
  ];
  if (label) {
    const ink = inkBox(label, font);
    const capY = y + Math.floor((SPINNER_SIZE - ink.capHeight) / 2);
    const { dx, dy } = offsetOf(textOffset);
    els.push(
      text(
        id(key, "loader.text"),
        label,
        font,
        color,
        x + SPINNER_SIZE + gap - ink.left + dx,
        capY - ink.capTop + dy,
        z,
      ),
    );
  }
  return els;
}
