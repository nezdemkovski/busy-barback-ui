import { generateXpm2 } from "@busy-app/busy-lib";
import { bitmap, id, text, offsetOf, type Offset } from "./lib/elements";
import { inkBox, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, layer, typography } from "./lib/theme";

const UP = ["..x..", ".xxx.", "xxxxx"];
const DOWN = ["xxxxx", ".xxx.", "..x.."];

export type DeltaProps = {
  value: number;
  x: number;
  baseline: number;
  decimals?: number;
  compactFrom?: number;
  suffix?: string;
  font?: MeasuredFont;
  upColor?: string;
  downColor?: string;
  flatColor?: string;
  gap?: number;
  z?: number;
  arrowOffset?: Offset;
  key?: string;
};

export function delta({
  value,
  x,
  baseline,
  decimals = 1,
  compactFrom = 10,
  suffix = "%",
  font = typography.body,
  upColor = colors.success,
  downColor = colors.error,
  flatColor = colors.muted,
  gap = 1,
  arrowOffset,
  z = layer.content,
  key,
}: DeltaProps): Element[] {
  const color = value > 0 ? upColor : value < 0 ? downColor : flatColor;
  const abs = Math.abs(value);
  const label = `${value > 0 ? "+" : value < 0 ? "-" : ""}${abs.toFixed(abs >= compactFrom ? 0 : decimals)}${suffix}`;
  const ink = inkBox(label, font);
  const arrowY = baseline - ink.capHeight + Math.floor((ink.capHeight - 3) / 2);
  const rows = value < 0 ? DOWN : UP;
  const els: Element[] = [];
  if (value !== 0)
    els.push(
      bitmap(
        id(key, "delta.arrow"),
        generateXpm2({ palette: { ".": "none", x: color }, grid: rows }),
        x + offsetOf(arrowOffset).dx,
        arrowY + offsetOf(arrowOffset).dy,
        z,
      ),
    );
  const tx = value !== 0 ? x + 5 + gap : x;
  els.push(
    text(
      id(key, "delta.text"),
      label,
      font,
      color,
      tx - ink.left,
      baseline - ink.capTop - ink.capHeight,
      z,
    ),
  );
  return els;
}
