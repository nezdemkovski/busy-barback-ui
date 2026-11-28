import { color } from "@ui/lib/theme";
import { sparkline } from "@ui/sparkline";
import { pick, type Input } from "@/display/input";

const week = [4, 7, 5, 9, 6, 11, 8];

export default (t: number, input?: Input) => [
  sparkline({
    values: week,
    x: 2,
    y: 2,
    width: 68,
    height: 13,
    min: 0,
    fillColor: null,
    dots: true,
    cursor: pick(input, t, week.length, 900),
    color: color.success,
  }),
];

export const interactive = true;
