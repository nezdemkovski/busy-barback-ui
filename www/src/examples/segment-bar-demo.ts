import { Font, text } from "@ui/lib/elements";
import { color, layer } from "@ui/lib/theme";
import { segmentBar } from "@ui/pager";
import { pick, type Input } from "@/display/input";

export default (t: number, input?: Input) => [
  text("chord", "Am7", Font.large, color.foreground, 1, 0, layer.content),
  ...segmentBar({ count: 6, index: pick(input, t, 6, 600) }),
];

export const interactive = true;
