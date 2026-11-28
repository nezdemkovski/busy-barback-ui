import { barChart } from "@ui/bar-chart";
import { Font, Orientation } from "@ui/lib/elements";
import { chart, color } from "@ui/lib/theme";
import { textRun } from "@ui/text-run";

const top = [
  { name: "CS2", hours: 42 },
  { name: "Dota", hours: 27 },
  { name: "Hades", hours: 11 },
];

export default () => [
  ...top.flatMap((g, i) =>
    textRun({
      parts: [{ text: g.name }],
      x: 1,
      baseline: 5 + i * 5,
      font: Font.tiny,
      color: color.muted,
      key: `n${i}`,
    }),
  ),
  ...barChart({
    values: top.map((g) => g.hours),
    x: 22,
    y: 1,
    height: 48,
    orientation: Orientation.horizontal,
    barWidth: 4,
    gap: 1,
    color: (_, i) => chart[i]!,
  }),
];
