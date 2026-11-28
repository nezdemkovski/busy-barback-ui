import { Align, aligned, id, text } from "./lib/elements";
import { fontMetrics, inkBox, wrapText, type MeasuredFont } from "./lib/font-width";
import type { Element } from "./lib/screen";
import { color as colors, grid, layer, typography } from "./lib/theme";

export type TextBlockProps = {
  text: string | string[];
  x?: number;
  y?: number;
  width?: number;
  rows?: number;
  offset?: number;
  lineStep?: number;
  align?: Align;
  font?: MeasuredFont;
  color?: string;
  z?: number;
  key?: string;
};

export const textBlockLines = (
  value: string | string[],
  width = grid.full.width,
  font: MeasuredFont = typography.body,
) => (Array.isArray(value) ? value : wrapText(value, width, font));

export const textBlockPositions = (lines: string[], rows = 2) =>
  Math.max(1, lines.length - rows + 1);

export function textBlock({
  text: value,
  x = grid.full.x,
  y = grid.line[0]!.y,
  width = grid.full.width,
  rows = 2,
  offset = 0,
  font = typography.body,
  lineStep = font === typography.body
    ? grid.line[1]!.y - grid.line[0]!.y
    : fontMetrics(font).lineHeight,
  align = Align.start,
  color = colors.foreground,
  z = layer.content,
  key,
}: TextBlockProps): Element[] {
  const lines = textBlockLines(value, width, font);
  const first = Math.max(0, Math.min(offset, textBlockPositions(lines, rows) - 1));
  return lines.slice(first, first + rows).map((line, k) => {
    const ink = inkBox(line, font);
    return text(
      id(key, `line${k}`),
      line,
      font,
      color,
      aligned(x, width, ink.width, align) - ink.left,
      y + k * lineStep,
      z,
      width,
    );
  });
}
