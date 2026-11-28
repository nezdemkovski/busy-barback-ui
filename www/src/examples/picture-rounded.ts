import { pictureOf, picture, Picture } from "@ui/picture";
import { MIRA } from "../blocks/data";

export default () => [
  ...picture({ picture: pictureOf(MIRA.avatar, Picture.empty), x: 20, radius: 3, key: "a" }),
  ...picture({ picture: Picture.empty, x: 38, radius: 7, key: "b" }),
];
