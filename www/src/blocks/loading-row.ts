import { color, grid } from "@ui/lib/theme";
import { marquee, marqueeMask } from "@ui/marquee";
import { Picture, picture, pictureOf } from "@ui/picture";
import { skeleton, SkeletonShape } from "@ui/skeleton";
import { REX, type Person } from "./data";

export function loadingRow(person: Person | null, t: number) {
  const { x, width } = grid.text;
  if (!person)
    return [
      ...picture({ picture: Picture.loading }),
      ...skeleton({ shape: SkeletonShape.lineLong, x, y: grid.line[0]!.caps }),
      ...skeleton({ shape: SkeletonShape.lineShort, x, y: grid.line[1]!.caps }),
    ];
  return [
    marqueeMask({ x }),
    ...picture({ picture: pictureOf(person.avatar, Picture.empty), status: person.status }),
    marquee({ id: "name", text: person.name, x, y: grid.line[0]!.y, width, t }),
    marquee({
      id: "activity",
      text: person.activity,
      x,
      y: grid.line[1]!.y,
      width,
      t,
      color: color.muted,
    }),
  ];
}

export default (t: number) => loadingRow(t % 4000 > 2000 ? REX : null, t);
