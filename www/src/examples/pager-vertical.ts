import { Align, Orientation } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";
import { pager } from "@ui/pager";
import { pick, type Input } from "@/display/input";

export default (t: number, input?: Input) =>
  pager({
    count: 4,
    index: pick(input, t, 4, 800),
    orientation: Orientation.vertical,
    x: 69,
    y: 8,
    align: Align.center,
    color: color.info,
  });

export const interactive = true;
