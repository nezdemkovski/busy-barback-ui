import { bitmap, id, rect } from "./lib/elements";
import type { Element } from "./lib/screen";
import { layer } from "./lib/theme";
import { pixels } from "./lib/xpm";

export const HEATMAP_GREENS = ["#161B22FF", "#0E4429FF", "#006D32FF", "#26A641FF", "#39D353FF"];

export type HeatmapProps = {
  values: number[][];
  x: number;
  y: number;
  cellWidth?: number;
  cellHeight?: number;
  gap?: number;
  colors?: string[];
  mark?: { column: number; row: number; color: string };
  z?: number;
  key?: string;
};

export function heatmap({
  values,
  x,
  y,
  cellWidth = 2,
  cellHeight = 2,
  gap = 0,
  colors = HEATMAP_GREENS,
  mark,
  z = layer.content,
  key,
}: HeatmapProps): Element[] {
  const rows = Math.max(0, ...values.map((c) => c.length));
  const w = values.length * (cellWidth + gap) - gap,
    h = rows * (cellHeight + gap) - gap;
  const img = pixels(w, h);
  values.forEach((column, c) =>
    column.forEach((level, r) => {
      const color = colors[Math.max(0, Math.min(colors.length - 1, Math.round(level)))]!;
      img.rect(c * (cellWidth + gap), r * (cellHeight + gap), cellWidth, cellHeight, color);
    }),
  );
  const els: Element[] = [bitmap(id(key, "heatmap"), img.xpm(), x, y, z)];
  if (mark)
    els.push(
      rect(
        id(key, "heatmap.mark"),
        x + mark.column * (cellWidth + gap),
        y + mark.row * (cellHeight + gap),
        cellWidth,
        cellHeight,
        mark.color,
        z + 1,
      ),
    );
  return els;
}
