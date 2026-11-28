import { color } from "@ui/lib/theme";
import { legend } from "@ui/legend";
import { sparkline } from "@ui/sparkline";

const down = Array.from(
  { length: 40 },
  (_, i) => 60 + 30 * Math.sin(i / 5) + 10 * Math.sin(i * 1.7),
);
const up = Array.from(
  { length: 40 },
  (_, i) => 20 + 10 * Math.sin(i / 4 + 1) + 4 * Math.sin(i * 2.3),
);

export default () => [
  sparkline({
    values: down,
    series: [{ values: up, color: color.warning, fillColor: null }],
    x: 0,
    y: 5,
    height: 11,
    min: 0,
    color: color.info,
    fillColor: null,
  }),
  ...legend({
    items: [
      { label: "DOWN", color: color.info },
      { label: "UP", color: color.warning },
    ],
    x: 1,
    y: 0,
  }),
];
