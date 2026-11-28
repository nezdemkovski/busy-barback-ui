import { shade } from "@ui/lib/color";
import { chart } from "@ui/lib/theme";
import { sparkline } from "@ui/sparkline";

const wave = (a: number, b: number, c: number) =>
  Array.from({ length: 36 }, (_, i) => a + b * Math.sin(i / c) + b * 0.5);

export default () => [
  sparkline({
    values: wave(3, 2, 5),
    series: [
      { values: wave(2, 1.5, 3), color: chart[1], fillColor: shade(chart[1]!, 0.5) },
      { values: wave(1.5, 1, 7), color: chart[2], fillColor: shade(chart[2]!, 0.5) },
    ],
    stacked: true,
    expand: true,
    y: 0,
    height: 16,
    color: chart[0],
    fillColor: shade(chart[0]!, 0.5),
  }),
];
