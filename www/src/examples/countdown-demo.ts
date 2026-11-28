import { countdown } from "@ui/countdown";
import { Align } from "@ui/lib/elements";
import { textRun } from "@ui/text-run";
import { color } from "@ui/lib/theme";

const at = Date.now() + 25 * 60_000;

export default () => [
  ...textRun({ parts: [{ text: "Focus" }], x: 1, baseline: 11, color: color.muted }),
  ...countdown({ at, x: 70, y: 6, align: Align.end }),
];
