import { Align, id, offsetOf, rect, text, type Offset } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export const HintKey = { start: "START", ok: "OK", back: "BACK", wheel: "WHEEL" } as const;
export type HintKey = (typeof HintKey)[keyof typeof HintKey];

export type KeyHintProps = {
  keyName: HintKey | string;
  label?: string;
  x: number;
  y: number;
  align?: Align;
  keyFont?: MeasuredFont;
  font?: MeasuredFont;
  keyColor?: string;
  plateColor?: string;
  color?: string;
  paddingX?: number;
  paddingY?: number;
  radius?: number;
  gap?: number;
  labelOffset?: Offset;
  z?: number;
  key?: string;
};

export function keyHintWidth({
  keyName,
  label,
  keyFont = typography.caption,
  font = typography.body,
  paddingX = 2,
  gap = 3,
}: Pick<KeyHintProps, "keyName" | "label" | "keyFont" | "font" | "paddingX" | "gap">) {
  const plate = inkBox(keyName, keyFont).width + 2 * paddingX;
  return label ? plate + gap + inkBox(label, font).width : plate;
}

export function keyHint({
  keyName,
  label,
  x,
  y,
  align = Align.start,
  keyFont = typography.caption,
  font = typography.body,
  keyColor = colors.background,
  plateColor = colors.muted,
  color = colors.foreground,
  paddingX = 2,
  paddingY = 1,
  radius = 1,
  gap = 3,
  labelOffset,
  z = layer.content,
  key,
}: KeyHintProps): Element[] {
  const width = keyHintWidth({ keyName, label, keyFont, font, paddingX, gap });
  const left =
    align === Align.end ? x - width : align === Align.center ? x - Math.floor(width / 2) : x;
  const k = inkBox(keyName, keyFont);
  const plateW = k.width + 2 * paddingX,
    plateH = k.capHeight + 2 * paddingY;
  const els: Element[] = [
    rect(id(key, "hint.plate"), left, y, plateW, plateH, plateColor, z, radius ? { radius } : {}),
    text(
      id(key, "hint.key"),
      keyName,
      keyFont,
      keyColor,
      left + paddingX - k.left,
      y + paddingY - k.capTop,
      z + 1,
    ),
  ];
  if (label) {
    const l = inkBox(label, font);
    const { dx, dy } = offsetOf(labelOffset);
    const capY = y + Math.floor((plateH - l.capHeight) / 2);
    els.push(
      text(
        id(key, "hint.label"),
        label,
        font,
        color,
        left + plateW + gap - l.left + dx,
        capY - l.capTop + dy,
        z,
      ),
    );
  }
  return els;
}
