import { textBlock, textBlockLines, textBlockPositions } from "@ui/text-block";
import { scrollArrows } from "@ui/scroll";
import { pick, type Input } from "@/display/input";

const about =
  "Factorio is a game about building and maintaining factories. You mine resources, research technologies and automate production.";
const lines = textBlockLines(about);
const count = textBlockPositions(lines);

export default (t: number, input?: Input) => {
  const offset = pick(input, t, count, 1200);
  return [...textBlock({ text: lines, offset }), ...scrollArrows({ index: offset, count })];
};

export const interactive = true;
