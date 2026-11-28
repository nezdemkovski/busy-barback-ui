import { id, rect, text, offsetOf, type Offset } from "./lib/elements";
import { shade, tint } from "./lib/color";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type TagProps = {
  text: string;
  x: number;
  y: number;
  color?: string;
  background?: string;
  textColor?: string;
  paddingX?: number;
  paddingY?: number;
  radius?: number;
  font?: MeasuredFont;
  z?: number;
  textOffset?: Offset;
  key?: string;
};

export function tagSize(
  label: string,
  {
    font = typography.body,
    paddingX = 3,
    paddingY = 2,
  }: { font?: MeasuredFont; paddingX?: number; paddingY?: number } = {},
) {
  const ink = inkBox(label, font);
  return { width: ink.width + 2 * paddingX, height: ink.capHeight + 2 * paddingY };
}

export function tag({
  text: label,
  x,
  y,
  color = colors.info,
  background = shade(color, 0.68),
  textColor = tint(color, 0.45),
  paddingX = 3,
  paddingY = 2,
  radius = 2,
  font = typography.body,
  textOffset,
  z = layer.content,
  key,
}: TagProps): Element[] {
  const ink = inkBox(label, font);
  const size = tagSize(label, { font, paddingX, paddingY });
  return [
    rect(
      id(key, "tag.plate"),
      x,
      y,
      size.width,
      size.height,
      background,
      z,
      radius ? { radius } : {},
    ),
    text(
      id(key, "tag.text"),
      label,
      font,
      textColor,
      x + paddingX - ink.left + offsetOf(textOffset).dx,
      y + paddingY - ink.capTop + offsetOf(textOffset).dy,
      z + 1,
    ),
  ];
}
