import { dayTimeline } from "@ui/day-timeline";
import { color } from "@ui/lib/theme";

const rain = [0.5, 0.9, 1.4, 1.6, 2.6, 2.8].map((h) => ({
  from: h,
  to: h + 0.2,
  color: color.info,
}));

export default () =>
  dayTimeline({
    events: rain,
    now: 1.1,
    start: 0,
    end: 3,
    every: 0.5,
    y: 6,
    height: 5,
    pastColor: "#1B2026FF",
  });
