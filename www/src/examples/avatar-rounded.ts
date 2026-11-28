import { avatarRow } from "@ui/avatar";
import { PEOPLE } from "../blocks/data";

export default () =>
  avatarRow({ avatars: PEOPLE.map((p) => ({ image: p.face })), x: 12, y: 4, radius: 2 });
