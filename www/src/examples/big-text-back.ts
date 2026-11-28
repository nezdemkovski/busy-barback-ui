import { bigText } from "@ui/big-text";
import { Align, Side } from "@ui/lib/elements";
import { color, grid } from "@ui/lib/theme";

export default () =>
  bigText({
    text: "25:00",
    x: grid.back.content / 2,
    y: 15,
    scale: 5,
    align: Align.center,
    color: color.warning,
    side: Side.back,
  });

export const side = "back";
