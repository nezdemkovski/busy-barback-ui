import { color } from "@ui/lib/theme";
import { segmented, SegmentedStyle } from "@ui/segmented";

export default () => [
  ...segmented({
    options: ["1h", "1d", "1w"],
    index: 1,
    x: 18,
    y: 4,
    style: SegmentedStyle.ring,
    accent: color.warning,
    key: "a",
  }),
  ...segmented({
    options: ["C", "F"],
    index: 0,
    x: 56,
    y: 4,
    style: SegmentedStyle.underline,
    accent: color.info,
    key: "b",
  }),
];
