import { marquee } from "@ui/marquee";

export default (t: number) => [
  marquee({
    id: "title",
    text: "A song title far too long for its place",
    x: 11,
    y: 3,
    width: 50,
    t,
  }),
];
