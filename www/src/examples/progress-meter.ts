import { color } from "@ui/lib/theme";
import { progress, thresholdColor } from "@ui/progress";

export default (t: number) => {
  const v = (t % 6000) / 6000;
  return progress({
    value: v,
    x: 16,
    y: 5,
    width: 40,
    height: 6,
    frame: color.muted,
    color: thresholdColor(
      v,
      [
        [0.7, color.success],
        [0.9, color.warning],
      ],
      color.error,
    ),
  });
};
