import { color } from "@ui/lib/theme";
import { sparkline } from "@ui/sparkline";

const price = Array.from(
  { length: 72 },
  (_, i) => 50 + 14 * Math.sin(i / 9) + 6 * Math.sin(i / 2.7) + i * 0.3,
);

export default () => [
  sparkline({
    values: price,
    y: 0,
    height: 16,
    color: color.info,
    fillColor: "#2B6F7AFF",
    fillTo: color.background,
  }),
];
