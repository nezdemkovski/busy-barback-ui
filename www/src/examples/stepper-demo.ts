import { stepper, stepValue } from "@ui/stepper";
import { bounce, Key, touched, type Input } from "@/display/input";

const range = { min: 5, max: 60, step: 5 };

export default (t: number, input?: Input) => {
  let value = 25;
  if (touched(input))
    for (const e of input!.events)
      if (e.key === Key.wheel) value = stepValue(value, e.delta ?? 0, range);
  if (!touched(input)) value = 5 + bounce(t, 12, 700) * 5;
  return stepper({
    value,
    unit: "min",
    canDecrease: value > range.min,
    canIncrease: value < range.max,
  });
};

export const interactive = true;
