import { Font, text } from "@ui/lib/elements";
import { color, grid, layer } from "@ui/lib/theme";
import { scrollArrows } from "@ui/scroll";
import { pick, type Input } from "@/display/input";

type Line = { text: string; font: Font; color: string };

const LINES: Line[] = [
  { text: "Factorio", font: Font.bold, color: color.foreground },
  { text: "2020, Strategy", font: Font.small, color: color.muted },
  { text: "Build and maintain", font: Font.small, color: color.body },
  { text: "factories. Mine", font: Font.small, color: color.body },
  { text: "resources, research", font: Font.small, color: color.body },
  { text: "and automate.", font: Font.small, color: color.body },
];

export const positions = (lines: Line[]) => Math.max(0, lines.length - 2) + 1;

export function detailCard(lines: Line[], offset: number) {
  const { x, width } = grid.full;
  const at = (k: number, l: Line, y: number) =>
    text(`line${k}`, l.text, l.font, l.color, x, y, layer.content, width);
  const first = lines[offset];
  if (!first) return [];
  const screen =
    first.font !== Font.small
      ? [at(0, first, 2)]
      : [
          at(0, first, grid.line[0]!.y),
          ...(lines[offset + 1] ? [at(1, lines[offset + 1]!, grid.line[1]!.y)] : []),
        ];
  return [...screen, ...scrollArrows({ index: offset, count: positions(lines) })];
}

export default (t: number, input?: Input) =>
  detailCard(LINES, pick(input, t, positions(LINES), 1500));

export const interactive = true;
