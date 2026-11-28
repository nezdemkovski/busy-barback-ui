import { Align, id, rect, type Offset, offsetOf } from "./lib/elements";
import { withAlpha } from "./lib/color";
import type { MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer, typography } from "./lib/theme";
import { textRun } from "./text-run";

export type StepValueOptions = { min?: number; max?: number; step?: number; wrap?: boolean };

export function stepValue(
  value: number,
  delta: number,
  { min = -Infinity, max = Infinity, step = 1, wrap = false }: StepValueOptions = {},
) {
  const next = Math.round((value + delta * step) / step) * step;
  if (wrap && isFinite(min) && isFinite(max)) {
    const span = max - min + step;
    return ((((next - min) % span) + span) % span) + min;
  }
  return Math.max(min, Math.min(max, next));
}

export type StepperProps = {
  value: string | number;
  unit?: string;
  x?: number;
  baseline?: number;
  width?: number;
  canDecrease?: boolean;
  canIncrease?: boolean;
  font?: MeasuredFont;
  unitFont?: MeasuredFont;
  color?: string;
  unitColor?: string;
  arrowColor?: string;
  disabledColor?: string;
  unitOffset?: Offset;
  arrowOffset?: Offset;
  z?: number;
  key?: string;
};

export function stepper({
  value,
  unit,
  x = Math.floor(grid.width / 2),
  baseline = 11,
  width = 60,
  canDecrease = true,
  canIncrease = true,
  font = typography.title,
  unitFont = typography.body,
  color = colors.foreground,
  unitColor = colors.muted,
  arrowColor = colors.muted,
  disabledColor = withAlpha(colors.muted, 0.25),
  unitOffset,
  arrowOffset,
  z = layer.content,
  key,
}: StepperProps): Element[] {
  const parts = [
    { text: String(value), font, color },
    ...(unit ? [{ text: unit, font: unitFont, color: unitColor, offset: unitOffset }] : []),
  ];
  const els = textRun({ parts, x, baseline, align: Align.center, gap: 2, key });
  const { dx, dy } = offsetOf(arrowOffset);
  const mid = baseline - 3 + dy;
  const left = x - Math.floor(width / 2) + dx,
    right = x + Math.floor(width / 2) - 1 - dx;
  const px = (name: string, ax: number, ay: number, c: string) =>
    rect(id(key, name), ax, ay, 1, 1, c, z);
  const lc = canDecrease ? arrowColor : disabledColor,
    rc = canIncrease ? arrowColor : disabledColor;
  els.push(
    px("dec0", left, mid, lc),
    px("dec1", left + 1, mid - 1, lc),
    px("dec2", left + 1, mid + 1, lc),
    px("dec3", left + 2, mid - 2, lc),
    px("dec4", left + 2, mid + 2, lc),
    px("inc0", right, mid, rc),
    px("inc1", right - 1, mid - 1, rc),
    px("inc2", right - 1, mid + 1, rc),
    px("inc3", right - 2, mid - 2, rc),
    px("inc4", right - 2, mid + 2, rc),
  );
  return els;
}
