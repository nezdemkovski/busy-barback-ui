import { registerFontMaps } from "@busy-app/busy-lib";
import { extra_large } from "@busy-app/busy-lib/fonts";
import { Align, Font, id, text } from "./lib/elements";
import { inkBox, textWidth, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer } from "./lib/theme";

registerFontMaps(extra_large);

export const FIT_FONTS: MeasuredFont[] = [Font.extraLarge, Font.bold, Font.small, Font.tiny];

export const fitFont = (value: string, width: number, fonts: MeasuredFont[] = FIT_FONTS) =>
  fonts.find((f) => inkBox(value, f).width <= width) ?? null;

export function truncate(
  value: string,
  width: number,
  font: MeasuredFont = Font.small,
  ellipsis = "..",
): string {
  if (inkBox(value, font).width <= width) return value;
  let n = value.length;
  while (n > 0 && inkBox(value.slice(0, n).trimEnd() + ellipsis, font).width > width) n--;
  return n > 0 ? value.slice(0, n).trimEnd() + ellipsis : "";
}

export type FitTextProps = {
  text: string;
  x?: number;
  baseline: number;
  width: number;
  fonts?: MeasuredFont[];
  align?: Align;
  ellipsis?: string;
  color?: string;
  z?: number;
  key?: string;
};

export function fitText({
  text: value,
  x = 0,
  baseline,
  width,
  fonts = FIT_FONTS,
  align = Align.start,
  ellipsis = "..",
  color = colors.foreground,
  z = layer.content,
  key,
}: FitTextProps): Element[] {
  const font = fitFont(value, width, fonts) ?? fonts[fonts.length - 1]!;
  const shown = truncate(value, width, font, ellipsis);
  const box = inkBox(shown, font);
  const left =
    align === Align.end
      ? x + width - box.width
      : align === Align.center
        ? x + Math.floor((width - box.width) / 2)
        : x;
  return [
    text(
      id(key, "fit"),
      shown,
      font,
      color,
      left - box.left,
      baseline - box.capTop - box.capHeight,
      z,
      textWidth(shown, font),
    ),
  ];
}
