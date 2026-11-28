import { heatmap } from "@ui/heatmap";

const levels = Array.from({ length: 36 }, (_, w) =>
  Array.from({ length: 7 }, (__, d) =>
    Math.floor(Math.abs((Math.sin(w * 12.9898 + d * 78.233) * 43758.5453) % 1) * 5),
  ),
);

export default (t: number) =>
  heatmap({
    values: levels,
    x: 0,
    y: 1,
    mark: { column: 35, row: 6, color: Math.floor(t / 500) % 2 ? "#39D353FF" : "#FFFFFFFF" },
  });
