import { avatarStack } from "@ui/avatar";
import { PEOPLE } from "../blocks/data";

export default () =>
  avatarStack({ avatars: PEOPLE.map((p) => ({ image: p.face })), x: 20, y: 4, radius: 2 });
