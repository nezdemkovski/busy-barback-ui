import { BarLayout, barChart } from "@ui/bar-chart";

const weeks = [
  [6, 4],
  [9, 5],
  [7, 8],
  [11, 6],
  [8, 9],
  [12, 7],
  [10, 11],
];

export default () =>
  barChart({
    values: weeks,
    layout: BarLayout.grouped,
    x: 1,
    y: 1,
    height: 14,
    barWidth: 3,
    gap: 4,
  });
