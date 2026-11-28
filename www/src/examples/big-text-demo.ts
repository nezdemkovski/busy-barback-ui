import { bigText } from "@ui/big-text";
import { box } from "@ui/box";
import { Align } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";

export default () => [
  box({ x: 0, y: 0, width: 72, height: 16, color: color.success, to: color.info }),
  ...bigText({ text: "ON AIR", x: 36, y: 3, align: Align.center, outlineColor: color.background }),
];
