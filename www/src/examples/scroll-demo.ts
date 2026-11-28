import { scrollArrows } from "@ui/scroll";
import { pick, type Input } from "@/display/input";

export default (t: number, input?: Input) => scrollArrows({ index: pick(input, t, 3), count: 3 });

export const interactive = true;
