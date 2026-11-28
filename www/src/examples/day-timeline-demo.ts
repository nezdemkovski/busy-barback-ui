import { dayTimeline } from "@ui/day-timeline";
import { color } from "@ui/lib/theme";
import { textRun } from "@ui/text-run";

const events = [
  { from: 9.5, to: 10, color: color.info },
  { from: 11, to: 12.5, color: color.warning },
  { from: 14, to: 15, color: color.info },
  { from: 16.5, to: 17, color: color.success },
];

export default () => [
  ...textRun({
    parts: [{ text: "Sync 11:00" }, { text: "in 25m", color: color.muted }],
    x: 1,
    baseline: 7,
    gap: 3,
  }),
  ...dayTimeline({ events, now: 10.6, start: 8, end: 20, every: 1, y: 11, height: 4 }),
];
