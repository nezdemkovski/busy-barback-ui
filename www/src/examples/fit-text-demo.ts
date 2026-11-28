import { fitText } from "@ui/fit-text";
import { pick, type Input } from "@/display/input";

const names = ["Hades", "Factorio", "Cyberpunk 2077", "Baldur's Gate 3: Definitive"];

export default (t: number, input?: Input) =>
  fitText({ text: names[pick(input, t, names.length, 1400)]!, x: 1, baseline: 12, width: 70 });

export const interactive = true;
