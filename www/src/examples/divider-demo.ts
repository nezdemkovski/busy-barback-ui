import { clock } from "@ui/clock";
import { divider } from "@ui/divider";
import { Orientation } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";

export default () => [
  ...clock({ time: new Date(2026, 0, 1, 4, 51), x: 2, baseline: 11, key: "a" }),
  ...divider({ x: 36, y: 3, length: 10, orientation: Orientation.vertical }),
  ...clock({
    time: new Date(2026, 0, 1, 3, 12),
    x: 39,
    baseline: 11,
    color: color.muted,
    key: "b",
  }),
];
