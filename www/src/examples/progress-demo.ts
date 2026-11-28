import { progress } from "@ui/progress";
import { touched, wheelIndex, type Input } from "@/display/input";

export default (t: number, input?: Input) =>
  progress({
    value: touched(input) ? wheelIndex(input, 21, 12) / 20 : (t % 6000) / 6000,
    x: 11,
    y: 7,
    width: 50,
  });

export const interactive = true;
