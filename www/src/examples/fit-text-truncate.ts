import { Font } from "@ui/lib/elements";
import { fitText } from "@ui/fit-text";

export default () => [
  ...fitText({
    text: "Slay the Spire II",
    x: 1,
    baseline: 6,
    width: 70,
    fonts: [Font.small],
    key: "a",
  }),
  ...fitText({
    text: "The Elder Scrolls V: Skyrim",
    x: 1,
    baseline: 14,
    width: 70,
    fonts: [Font.small],
    key: "b",
  }),
];
