import { delta } from "@ui/delta";
import { Freshness, offlineBadge, withFreshness } from "@ui/freshness";
import { textRun } from "@ui/text-run";
import { pick, type Input } from "@/display/input";

const states = [Freshness.live, Freshness.stale, Freshness.lost];

export default (t: number, input?: Input) => {
  const freshness = states[pick(input, t, states.length, 1500)]!;
  const row = [
    ...textRun({ parts: [{ text: "Soil" }], x: 1, baseline: 11 }),
    ...textRun({ parts: [{ text: "42%" }], x: 20, baseline: 11, key: "price" }),
  ];
  return [
    ...withFreshness(row, freshness),
    ...(freshness === Freshness.lost
      ? offlineBadge({ x: 64, y: 6 })
      : withFreshness(delta({ value: 1.3, x: 70, baseline: 11 }), freshness)),
  ];
};

export const interactive = true;
