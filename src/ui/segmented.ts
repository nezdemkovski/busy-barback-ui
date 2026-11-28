import { Align, id, rect, text } from "./lib/elements";
import { withAlpha } from "./lib/color";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer, typography } from "./lib/theme";

export const SegmentedStyle = { plate: "plate", ring: "ring", underline: "underline" } as const;
export type SegmentedStyle = (typeof SegmentedStyle)[keyof typeof SegmentedStyle];

export type SegmentedProps = {
  options: string[];
  index: number;
  x?: number;
  y?: number;
  align?: Align;
  style?: SegmentedStyle;
  gap?: number;
  paddingX?: number;
  paddingY?: number;
  radius?: number;
  font?: MeasuredFont;
  color?: string;
  activeColor?: string;
  inactiveColor?: string;
  accent?: string;
  z?: number;
  key?: string;
};

export function segmented({
  options,
  index,
  x = Math.floor(grid.width / 2),
  y = 4,
  align = Align.center,
  style = SegmentedStyle.plate,
  gap = 2,
  paddingX = 3,
  paddingY = 2,
  radius = 2,
  font = typography.body,
  color = colors.foreground,
  activeColor = style === SegmentedStyle.plate ? colors.background : color,
  inactiveColor = withAlpha(color, 0.45),
  accent = color,
  z = layer.content,
  key,
}: SegmentedProps): Element[] {
  const inks = options.map((o) => inkBox(o, font));
  const widths = inks.map((i) => i.width + 2 * paddingX);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (options.length - 1);
  let left =
    align === Align.end ? x - total : align === Align.center ? x - Math.floor(total / 2) : x;
  const capH = inks[0]?.capHeight ?? 5;
  const h = capH + 2 * paddingY;
  const els: Element[] = [];
  options.forEach((o, i) => {
    const ink = inks[i]!,
      w = widths[i]!,
      on = i === index;
    if (on && style === SegmentedStyle.plate)
      els.push(rect(id(key, "seg.plate"), left, y, w, h, accent, z, radius ? { radius } : {}));
    if (on && style === SegmentedStyle.ring)
      els.push(
        rect(id(key, "seg.ring"), left, y, w, h, "#00000000", z, {
          fill: "none",
          border_width: 1,
          border_color: accent,
          ...(radius ? { radius } : {}),
        }),
      );
    if (on && style === SegmentedStyle.underline)
      els.push(rect(id(key, "seg.line"), left + paddingX, y + h, ink.width, 1, accent, z));
    els.push(
      text(
        id(key, `seg${i}`),
        o,
        font,
        on ? activeColor : inactiveColor,
        left + paddingX - ink.left,
        y + paddingY - ink.capTop,
        z + 1,
      ),
    );
    left += w + gap;
  });
  return els;
}
