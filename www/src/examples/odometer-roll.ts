import { groupThousands } from "@kit/format";
import { Align } from "@ui/lib/elements";
import { color, typography } from "@ui/lib/theme";
import { rollValue } from "@ui/odometer";
import { textRun } from "@ui/text-run";

export default (t: number) => {
  const value = Math.round(rollValue(8_210, 10_000, t % 3000, 1600));
  return textRun({
    parts: [
      { text: groupThousands(value), font: typography.title },
      { text: "steps", color: color.muted },
    ],
    x: 36,
    baseline: 11,
    gap: 3,
    align: Align.center,
  });
};
