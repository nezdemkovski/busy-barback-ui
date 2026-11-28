import { avatarRow } from "@ui/avatar";
import { Font, text } from "@ui/lib/elements";
import { color, grid, layer } from "@ui/lib/theme";
import { Picture, picture, pictureOf } from "@ui/picture";
import { MIRA, PEOPLE } from "./data";

export default function onlineFriends() {
  const online = PEOPLE.slice(1, 5);
  return [
    ...picture({ picture: pictureOf(MIRA.avatar, Picture.empty), status: MIRA.status }),
    text(
      "count",
      `${online.length} ONLINE`,
      Font.small,
      color.foreground,
      grid.text.x,
      grid.line[0]!.y,
      layer.content,
    ),
    ...avatarRow({ avatars: online.map((p) => ({ image: p.face, status: p.status })) }),
  ];
}
