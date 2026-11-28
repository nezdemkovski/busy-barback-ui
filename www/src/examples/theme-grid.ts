import { rect } from "@ui/lib/elements";
import { grid } from "@ui/lib/theme";

export default function ThemeGrid() {
  const { picture: p, text, line, caps, arrows } = grid;
  return [
    rect("picture", p.x, p.y, p.size, p.size, "#57CBDE80", 1),
    rect("line0", text.x, line[0]!.caps, text.width, caps, "#90BA3C80", 1),
    rect("line1", text.x, line[1]!.caps, text.width, caps, "#90BA3C50", 1),
    rect("arrows", arrows.x - 1, 1, 3, grid.height - 2, "#E8A33A80", 1),
  ];
}
