import { Align } from "@ui/lib/elements";
import { marquee } from "@ui/marquee";

export default (t: number) => [
  marquee({
    id: "title",
    text: "Fits",
    x: 11,
    y: 3,
    width: 50,
    t,
    align: Align.center,
  }),
];
