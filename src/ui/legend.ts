import { Font, id, Orientation, rect, text } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { chart, color as colors, layer } from "./lib/theme";

export type LegendItem = { label: string; color?: string };

export type LegendProps = {
  items: LegendItem[];
  x?: number;
  y?: number;
  orientation?: Orientation;
  swatch?: number;
  gap?: number;
  itemGap?: number;
  lineStep?: number;
  font?: MeasuredFont;
  colors?: string[];
  textColor?: string;
  z?: number;
  key?: string;
};

export function legend({
  items,
  x = 0,
  y = 0,
  orientation = Orientation.horizontal,
  swatch = 3,
  gap = 2,
  itemGap = 4,
  lineStep,
  font = Font.tiny,
  colors: palette = chart,
  textColor = colors.muted,
  z = layer.content,
  key,
}: LegendProps): Element[] {
  const els: Element[] = [];
  let cx = x,
    cy = y;
  items.forEach((item, i) => {
    const box = inkBox(item.label, font);
    const sy = cy + Math.floor((box.capHeight - swatch) / 2);
    els.push(
      rect(
        id(key, `legend${i}.swatch`),
        cx,
        sy,
        swatch,
        swatch,
        item.color ?? palette[i % palette.length]!,
        z,
      ),
    );
    els.push(
      text(
        id(key, `legend${i}`),
        item.label,
        font,
        textColor,
        cx + swatch + gap - box.left,
        cy - box.capTop,
        z,
      ),
    );
    if (orientation === Orientation.horizontal) cx += swatch + gap + box.width + itemGap;
    else cy += lineStep ?? box.capHeight + 2;
  });
  return els;
}
