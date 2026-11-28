import { barChart } from "@ui/bar-chart";
import { Font, text } from "@ui/lib/elements";
import { color, layer } from "@ui/lib/theme";
import { pick, type Input } from "@/display/input";

const temps = Array.from({ length: 24 }, (_, i) => 10 + 9 * Math.sin((i - 6) / 4));
const heat = (v: number) =>
  v > 15 ? "#F2994AFF" : v > 10 ? "#F2C14EFF" : v > 5 ? "#9BD35AFF" : "#57A6DEFF";

export default (t: number, input?: Input) => {
  const hour = pick(input, t, 24, 600, 14);
  return [
    text(
      "hour",
      `${String(hour).padStart(2, "0")}:00`,
      Font.small,
      "#808080FF",
      1,
      -1,
      layer.content,
    ),
    text(
      "temp",
      `+${Math.round(temps[hour]!)}`,
      Font.small,
      color.foreground,
      55,
      -1,
      layer.content,
    ),
    ...barChart({ values: temps, x: 0, y: 7, height: 9, color: heat, selected: hour }),
  ];
};

export const interactive = true;
