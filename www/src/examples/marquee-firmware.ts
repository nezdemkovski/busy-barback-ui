import { marquee, MarqueeMode } from "@ui/marquee";

export default () => [
  marquee({
    id: "title",
    text: "A title far too long for its place on the display",
    x: 11,
    y: 3,
    width: 50,
    mode: MarqueeMode.firmware,
  }),
];
