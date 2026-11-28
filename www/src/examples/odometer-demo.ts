import { Align } from "@ui/lib/elements";
import { odometer } from "@ui/odometer";

const values = [1288, 1289, 1290, 1299, 1300];

export default (t: number) => {
  const step = 1600,
    i = Math.floor(t / step) % values.length;
  return odometer({
    value: values[i]!,
    previous: values[(i + values.length - 1) % values.length],
    t: t % step,
    x: 36,
    baseline: 11,
    align: Align.center,
  });
};
