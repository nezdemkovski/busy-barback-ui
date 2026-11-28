import { color } from "@ui/lib/theme";
import { tag, tagSize } from "@ui/tag";

export default () => {
  let x = 4;
  return (
    [
      ["Work", color.info],
      ["Bug", color.error],
      ["Yes", color.warning],
    ] as const
  ).flatMap(([text, c], i) => {
    const els = tag({ text, color: c, x, y: 4, key: `t${i}` });
    x += tagSize(text).width + 3;
    return els;
  });
};
