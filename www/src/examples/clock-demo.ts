import { clock } from "@ui/clock";
import { touched, wheelIndex, type Input } from "@/display/input";

export default (t: number, input?: Input) => {
  const minutes = touched(input) ? wheelIndex(input, 24 * 60, 10 * 60 + 26) : 10 * 60 + 26;
  return clock({
    time: new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60),
    hour12: true,
    x: 15,
    baseline: 11,
    colonOn: Math.floor(t / 1000) % 2 === 0,
  });
};

export const interactive = true;
