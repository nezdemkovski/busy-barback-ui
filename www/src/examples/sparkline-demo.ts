import { Font, text } from "@ui/lib/elements";
import { color, layer } from "@ui/lib/theme";
import { sparkline } from "@ui/sparkline";

const series = (shift: number) =>
  Array.from(
    { length: 72 },
    (_, i) => 50 + 18 * Math.sin(i / 7 + shift) + 9 * Math.sin(i / 2.3 + shift * 2) + i * 0.4,
  );

export default (t: number) => [
  text("name", "CPU", Font.small, color.foreground, 1, -2, layer.content),
  sparkline({ values: series(Math.floor(t / 300) / 10), y: 7, height: 9 }),
];
