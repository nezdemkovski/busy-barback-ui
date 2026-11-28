import { confetti } from "@ui/celebration";
import { color } from "@ui/lib/theme";
import { banner } from "@ui/overlay";

export default (t: number) => [
  ...banner({ title: "GOAL!", color: color.success }),
  ...confetti({ t: t % 2600, duration: 2600 }),
];
