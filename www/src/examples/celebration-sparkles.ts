import { sparkles } from "@ui/celebration";
import { Align } from "@ui/lib/elements";
import { color, typography } from "@ui/lib/theme";
import { textRun } from "@ui/text-run";

export default (t: number) => [
  ...textRun({
    parts: [{ text: "Level up!" }],
    x: 36,
    baseline: 11,
    align: Align.center,
    font: typography.title,
    color: color.warning,
  }),
  ...sparkles({ t, count: 7 }),
];
