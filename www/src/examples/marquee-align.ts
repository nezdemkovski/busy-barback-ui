import { Align } from "@ui/lib/elements";
import { grid } from "@ui/lib/theme";
import { marquee } from "@ui/marquee";

export default (t: number) => [
  marquee({ id: "a", text: "Left", x: 1, y: -1, width: 66, t }),
  marquee({ id: "b", text: "Center", x: 1, y: -1, width: 66, t, align: Align.center }),
  marquee({ id: "c", text: "Right", x: 1, y: grid.line[1]!.y, width: 66, t, align: Align.end }),
];
