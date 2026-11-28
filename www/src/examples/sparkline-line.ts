import { color } from "@ui/lib/theme";
import { sparkline } from "@ui/sparkline";

export default () => [
  sparkline({
    values: Array.from({ length: 36 }, (_, i) => Math.sin(i / 4) * 10 + i / 3),
    y: 0,
    height: 16,
    color: color.info,
    fillColor: null,
  }),
];
