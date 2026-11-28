import { Align, aligned, id, text } from "./lib/elements";
import { inkBox, textWidth, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

export type WheelItem = string | { label: string; prefix?: string };

export type WheelPickerProps = {
  items: WheelItem[];
  index: number;
  x?: number;
  width?: number;
  align?: Align;
  y?: number;
  step?: number;
  around?: number;
  prefixWidth?: number;
  prefixGap?: number;
  font?: MeasuredFont;
  color?: string;
  dimColor?: string;
  z?: number;
  key?: string;
};

const parts = (item: WheelItem) =>
  typeof item === "string" ? { label: item, prefix: undefined } : item;

export function wheelPicker({
  items,
  index,
  x = 1,
  width = 34,
  align = Align.start,
  y,
  step = 7,
  around = 1,
  prefixWidth,
  prefixGap = 1,
  font = typography.body,
  color = colors.foreground,
  dimColor = "#808080FF",
  z = layer.content,
  key,
}: WheelPickerProps): Element[] {
  const ink = inkBox("H", font);
  const capY = y ?? Math.floor((16 - ink.capHeight) / 2);
  const prefixes = items.map((i) => parts(i).prefix);
  const pw = prefixWidth ?? Math.max(0, ...prefixes.map((p) => (p ? textWidth(p, font) : 0)));
  const els: Element[] = [];
  for (let d = -around; d <= around; d++) {
    const i = index + d;
    if (i < 0 || i >= items.length) continue;
    const { label, prefix } = parts(items[i]!);
    const c = d === 0 ? color : dimColor,
      ty = capY + d * step - ink.capTop;
    const lx = x + (pw ? pw + prefixGap : 0);
    if (prefix)
      els.push(
        text(id(key, `wheel.prefix${d}`), prefix, font, c, x + pw - textWidth(prefix, font), ty, z),
      );
    const lw = width - (lx - x);
    els.push(
      text(
        id(key, `wheel.label${d}`),
        label,
        font,
        c,
        aligned(lx, lw, textWidth(label, font), align),
        ty,
        z,
      ),
    );
  }
  return els;
}
