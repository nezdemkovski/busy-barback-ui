import { Picture, picture, pictureOf } from "@ui/picture";
import { MIRA } from "../blocks/data";

export default () => [...picture({ picture: pictureOf(MIRA.avatar, Picture.empty), x: 29 })];
