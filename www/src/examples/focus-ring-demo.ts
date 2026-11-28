import { focusRing, ringAround } from "@ui/focus-ring";
import { Font, text } from "@ui/lib/elements";
import { inkBox } from "@ui/lib/font-width";
import { color, layer } from "@ui/lib/theme";
import { pick, type Input } from "@/display/input";

const items = ["Warm", "Day", "Cold"];

export default (t: number, input?: Input) => {
  const sel = pick(input, t, items.length);
  const widths = items.map((s) => inkBox(s).width);
  let x = Math.floor((72 - widths.reduce((a, b) => a + b, 0) - 7 * (items.length - 1)) / 2);
  const xs = widths.map((w) => ((x += w + 7), x - w - 7));
  const y = 3 - inkBox("H").capTop + 2;
  return [
    ...items.map((s, i) =>
      text(
        `i${i}`,
        s,
        Font.small,
        i === sel ? color.foreground : "#FFFFFF60",
        xs[i]!,
        y,
        layer.content,
      ),
    ),
    focusRing(ringAround(items[sel]!, xs[sel]!, y)),
  ];
};

export const interactive = true;
