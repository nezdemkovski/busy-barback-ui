import { color } from "@ui/lib/theme";
import { progress } from "@ui/progress";

export default (t: number) =>
  progress({
    value: 1 - (t % 10000) / 10000,
    x: 0,
    y: 14,
    width: 72,
    color: color.success,
    to: color.info,
  });
