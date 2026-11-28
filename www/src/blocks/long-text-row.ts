import { color, grid } from "@ui/lib/theme";
import { marquee, marqueeMask } from "@ui/marquee";
import { Picture, picture, pictureOf } from "@ui/picture";
import { LONG } from "./data";

export default function longTextRow(t: number) {
  const { x, width } = grid.text;
  return [
    marqueeMask({ x }),
    ...picture({ picture: pictureOf(LONG.avatar, Picture.empty), status: LONG.status }),
    marquee({ id: "name", text: LONG.name, x, y: grid.line[0]!.y, width, t }),
    marquee({
      id: "activity",
      text: LONG.activity,
      x,
      y: grid.line[1]!.y,
      width,
      t,
      color: color.muted,
    }),
  ];
}
