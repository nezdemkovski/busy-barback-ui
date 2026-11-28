import { segmented } from "@ui/segmented";
import { pick, type Input } from "@/display/input";

const options = ["Easy", "Normal", "Hard"];

export default (t: number, input?: Input) =>
  segmented({ options, index: pick(input, t, options.length) });

export const interactive = true;
