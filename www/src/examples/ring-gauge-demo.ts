import { color } from "@ui/lib/theme";
import { ringGauge } from "@ui/ring";
import { textRun } from "@ui/text-run";

export default (t: number) => {
  const value = 0.15 + 0.8 * ((Math.sin(t / 1400) + 1) / 2);
  return [
    ...ringGauge({ value, label: String(Math.round(value * 100)) }),
    ...textRun({ parts: [{ text: "Battery" }], x: 18, baseline: 6 }),
    ...textRun({
      parts: [{ text: "2h 40m left" }],
      x: 18,
      baseline: 14,
      color: color.muted,
      key: "sub",
    }),
  ];
};
