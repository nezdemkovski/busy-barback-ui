import { box, Fill } from "@ui/box";
import { color } from "@ui/lib/theme";

export default () => [
  box({ x: 1, y: 1, width: 16, height: 14, color: color.success, to: color.info, key: "a" }),
  box({
    x: 19,
    y: 1,
    width: 16,
    height: 14,
    color: color.warning,
    to: color.error,
    fill: Fill.vertical,
    key: "b",
  }),
  box({ x: 37, y: 1, width: 16, height: 14, fill: Fill.none, borderWidth: 1, radius: 3, key: "c" }),
  box({ x: 55, y: 1, width: 16, height: 14, color: "#57CBDE80", radius: 2, key: "d" }),
];
