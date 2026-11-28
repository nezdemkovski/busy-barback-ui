import { burst } from "@ui/celebration";
import { Align } from "@ui/lib/elements";
import { typography } from "@ui/lib/theme";
import { textRun } from "@ui/text-run";

export default (t: number) => [
  ...textRun({
    parts: [{ text: "1,000" }],
    x: 36,
    baseline: 11,
    align: Align.center,
    font: typography.title,
  }),
  ...burst({ t: t % 1800, x: 36, y: 7, radius: 16 }),
];
