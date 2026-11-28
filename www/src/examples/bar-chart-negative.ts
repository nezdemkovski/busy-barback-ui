import { barChart } from "@ui/bar-chart";
import { color } from "@ui/lib/theme";

const pnl = [
  3.2, 1.1, -2.4, 4.5, -0.8, -3.1, 2.2, 5.1, -1.5, 0.9, 3.8, -2.2, 1.7, 4.1, -0.5, 2.6, -3.4, 1.2,
];

export default () =>
  barChart({
    values: pnl,
    x: 0,
    y: 1,
    height: 14,
    barWidth: 3,
    gap: 1,
    baselineColor: color.track,
  });
