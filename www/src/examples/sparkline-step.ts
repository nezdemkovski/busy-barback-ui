import { color } from "@ui/lib/theme";
import { Curve, sparkline } from "@ui/sparkline";

const ping = [18, 18, 22, 22, 22, 41, 41, 19, 19, 19, 64, 64, 20, 20, 21, 21, 21, 38, 18, 18];

export default () => [
  sparkline({
    values: ping,
    y: 1,
    height: 14,
    curve: Curve.step,
    color: color.info,
    reference: 30,
  }),
];
