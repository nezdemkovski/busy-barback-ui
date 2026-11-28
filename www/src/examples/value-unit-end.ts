import { Align } from "@ui/lib/elements";
import { color } from "@ui/lib/theme";
import { valueUnit } from "@ui/text-run";

export default () =>
  valueUnit({
    value: "+23",
    unit: "C",
    x: 70,
    baseline: 11,
    align: Align.end,
    color: color.warning,
    unitColor: color.warning,
  });
