import { wheelPicker } from "@ui/wheel-picker";
import { pick, type Input } from "@/display/input";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label, i) => ({
  prefix: String(24 + i),
  label,
}));

export default (t: number, input?: Input) =>
  wheelPicker({ items: days, index: pick(input, t, days.length, 1200), x: 25 });

export const interactive = true;
