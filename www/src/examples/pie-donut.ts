import { pie } from "@ui/ring";
import { textRun } from "@ui/text-run";
import { color } from "@ui/lib/theme";

export default () => [
  ...pie({ values: [5, 3, 2], hole: 3.5, gapColor: color.background }),
  ...textRun({ parts: [{ text: "10 tasks" }], x: 18, baseline: 6 }),
  ...textRun({ parts: [{ text: "5 done" }], x: 18, baseline: 14, color: color.muted, key: "sub" }),
];
