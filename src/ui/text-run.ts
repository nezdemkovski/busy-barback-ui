import { Align, id, text, offsetOf, type Offset } from "./lib/elements";
import { inkBox, textWidth, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type TextPart = { text: string; font?: MeasuredFont; color?: string; offset?: Offset };

export type TextRunProps = {
  parts: TextPart[];
  x: number;
  baseline: number;
  align?: Align;
  gap?: number;
  font?: MeasuredFont;
  color?: string;
  z?: number;
  key?: string;
};

export const textRunWidth = (parts: TextPart[], font: MeasuredFont = typography.body, gap = 1) =>
  parts.reduce((w, p, i) => w + inkBox(p.text, p.font ?? font).width + (i ? gap : 0), 0);

export function textRun({
  parts,
  x,
  baseline,
  align = Align.start,
  gap = 1,
  font = typography.body,
  color = colors.foreground,
  z = layer.content,
  key,
}: TextRunProps): Element[] {
  const total = textRunWidth(parts, font, gap);
  let ink =
    align === Align.end ? x - total : align === Align.center ? x - Math.floor(total / 2) : x;
  return parts.map((p, i) => {
    const f = p.font ?? font;
    const box = inkBox(p.text, f);
    const e = text(
      id(key, `run${i}`),
      p.text,
      f,
      p.color ?? color,
      ink - box.left + offsetOf(p.offset).dx,
      baseline - box.capTop - box.capHeight + offsetOf(p.offset).dy,
      z,
      textWidth(p.text, f),
    );
    ink += box.width + gap;
    return e;
  });
}

export type ValueUnitProps = Omit<TextRunProps, "parts"> & {
  value: string;
  unit: string;
  valueFont?: MeasuredFont;
  unitFont?: MeasuredFont;
  unitColor?: string;
  unitOffset?: Offset;
};

export const valueUnit = ({
  value,
  unit,
  valueFont = typography.title,
  unitFont = typography.body,
  unitColor = colors.muted,
  unitOffset,
  gap = 2,
  ...rest
}: ValueUnitProps): Element[] =>
  textRun({
    ...rest,
    gap,
    parts: [
      { text: value, font: valueFont, color: rest.color },
      { text: unit, font: unitFont, color: unitColor, offset: unitOffset },
    ],
  });
