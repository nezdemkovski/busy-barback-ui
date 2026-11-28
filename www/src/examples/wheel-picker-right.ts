import { Align } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";
import { wheelPicker } from "@ui/wheel-picker";
import { pick, type Input } from "@/display/input";

const items = ["Focus", "Break", "Long break", "Settings"];

export default (t: number, input?: Input) =>
  wheelPicker({
    items,
    index: pick(input, t, items.length, 1200),
    x: 26,
    width: 45,
    align: Align.end,
    color: color.warning,
  });

export const interactive = true;
