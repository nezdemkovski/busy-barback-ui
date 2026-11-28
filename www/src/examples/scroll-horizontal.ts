import { Align, Orientation } from "@ui/lib/elements";
import { marquee } from "@ui/marquee";
import { scrollArrows } from "@ui/scroll";
import { pick, type Input } from "@/display/input";

const items = ["Easy", "Normal", "Hard"];

export default (t: number, input?: Input) => {
  const index = pick(input, t, items.length);
  return [
    marquee({ id: "v", text: items[index]!, x: 4, y: 2, width: 64, t, align: Align.center }),
    ...scrollArrows({ index, count: items.length, orientation: Orientation.horizontal, y: 7 }),
  ];
};

export const interactive = true;
