import { Align, aligned, id, rect, text } from "./lib/elements";
import { withAlpha } from "./lib/color";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer, typography } from "./lib/theme";
import { HintKey, keyHint, keyHintWidth } from "./key-hint";

export type ScrimProps = {
  color?: string;
  opacity?: number;
  z?: number;
  key?: string;
};

export const scrim = ({
  color = colors.background,
  opacity = 0.75,
  z = layer.scrim,
  key,
}: ScrimProps = {}): Element =>
  rect(id(key, "scrim"), 0, 0, grid.width, grid.height, withAlpha(color, opacity), z);

export type BannerProps = {
  title: string;
  text?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color?: string;
  to?: string;
  radius?: number;
  align?: Align;
  paddingX?: number;
  titleFont?: MeasuredFont;
  font?: MeasuredFont;
  titleColor?: string;
  textColor?: string;
  gap?: number;
  z?: number;
  key?: string;
};

export function banner({
  title,
  text: sub,
  x = 0,
  y = 0,
  width = grid.width,
  height = grid.height,
  color = colors.error,
  to,
  radius = 0,
  align = Align.center,
  paddingX = 2,
  titleFont = typography.title,
  font = typography.body,
  titleColor = colors.foreground,
  textColor = withAlpha(colors.foreground, 0.85),
  gap = 2,
  z = layer.overlay,
  key,
}: BannerProps): Element[] {
  const t = inkBox(title, titleFont);
  const s = sub ? inkBox(sub, font) : null;
  const block = t.capHeight + (s ? gap + s.capHeight : 0);
  const top = y + Math.floor((height - block) / 2);
  const inner = width - 2 * paddingX;
  const els: Element[] = [
    rect(id(key, "banner"), x, y, width, height, color, z, {
      ...(to ? { fill: "gradient_h", fill_colors: [color, to] } : {}),
      ...(radius ? { radius } : {}),
    }),
    text(
      id(key, "banner.title"),
      title,
      titleFont,
      titleColor,
      aligned(x + paddingX, inner, t.width, align) - t.left,
      top - t.capTop,
      z + 1,
    ),
  ];
  if (sub && s)
    els.push(
      text(
        id(key, "banner.text"),
        sub,
        font,
        textColor,
        aligned(x + paddingX, inner, s.width, align) - s.left,
        top + t.capHeight + gap - s.capTop,
        z + 1,
      ),
    );
  return els;
}

export type ConfirmProps = {
  question: string;
  yes?: string;
  no?: string;
  font?: MeasuredFont;
  color?: string;
  scrimOpacity?: number;
  gap?: number;
  z?: number;
  key?: string;
};

export function confirm({
  question,
  yes = "yes",
  no = "no",
  font = typography.body,
  color = colors.foreground,
  scrimOpacity = 0.85,
  gap = 6,
  z = layer.overlay,
  key,
}: ConfirmProps): Element[] {
  const q = inkBox(question, font);
  const hintW =
    keyHintWidth({ keyName: HintKey.ok, label: yes }) +
    gap +
    keyHintWidth({ keyName: HintKey.back, label: no });
  const hintsX = Math.floor((grid.width - hintW) / 2);
  return [
    scrim({ opacity: scrimOpacity, z: z - 1, key }),
    text(
      id(key, "confirm.question"),
      question,
      font,
      color,
      Math.floor((grid.width - q.width) / 2) - q.left,
      2 - q.capTop,
      z,
    ),
    ...keyHint({ keyName: HintKey.ok, label: yes, x: hintsX, y: 9, z, key: `${key ?? ""}yes` }),
    ...keyHint({
      keyName: HintKey.back,
      label: no,
      x: hintsX + keyHintWidth({ keyName: HintKey.ok, label: yes }) + gap,
      y: 9,
      z,
      key: `${key ?? ""}no`,
    }),
  ];
}
