import { Font } from "@ui/lib/elements";
import { textRun } from "@ui/text-run";

export default () =>
  textRun({
    x: 20,
    baseline: 12,
    gap: 1,
    parts: [
      { text: "4", font: Font.extraLarge },
      { text: "h", font: Font.large },
      { text: " ", font: Font.small },
      { text: "11", font: Font.extraLarge },
      { text: "m", font: Font.large },
    ],
  });
