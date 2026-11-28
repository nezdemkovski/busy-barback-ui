import { color } from "@ui/lib/theme";
import { Orientation } from "@ui/lib/elements";
import { progress } from "@ui/progress";

export default (t: number) => {
  const v = (t % 4000) / 4000;
  return [
    ...progress({
      value: v,
      x: 12,
      y: 1,
      width: 3,
      height: 14,
      orientation: Orientation.vertical,
      key: "a",
    }),
    ...progress({
      value: v,
      x: 18,
      y: 1,
      width: 3,
      height: 14,
      orientation: Orientation.vertical,
      color: color.info,
      reverse: true,
      key: "b",
    }),
    ...progress({
      value: v,
      x: 24,
      y: 6,
      width: 40,
      height: 4,
      color: color.warning,
      radius: 2,
      reverse: true,
      key: "c",
    }),
  ];
};
