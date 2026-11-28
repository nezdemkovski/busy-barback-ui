import { barChart } from "@ui/bar-chart";

const cpu = Array.from({ length: 18 }, (_, i) => [
  20 + 15 * Math.abs(Math.sin(i / 3)),
  8 + 6 * Math.abs(Math.cos(i / 2)),
  3 + 2 * Math.abs(Math.sin(i)),
]);

export default () =>
  barChart({ values: cpu, x: 0, y: 1, height: 15, barWidth: 3, gap: 1, max: 60 });
