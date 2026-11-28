import { color } from "@ui/lib/theme";
import { banner, scrim } from "@ui/overlay";
import { picture, pictureOf, Picture } from "@ui/picture";
import { MIRA } from "../blocks/data";

export default () => [
  ...picture({ picture: pictureOf(MIRA.avatar, Picture.empty) }),
  scrim(),
  ...banner({
    title: "Mira is online",
    x: 4,
    y: 3,
    width: 64,
    height: 10,
    radius: 3,
    color: color.info,
  }),
];
