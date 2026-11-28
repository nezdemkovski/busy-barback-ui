import { pager } from "@ui/pager";
import { pick, type Input } from "@/display/input";

export default (t: number, input?: Input) =>
  pager({ count: 5, index: pick(input, t, 5, 800), size: 3, activeSize: 8, radius: 1 });

export const interactive = true;
