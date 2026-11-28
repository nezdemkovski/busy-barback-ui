import { avatarStack } from "@ui/avatar";
import { Align } from "@ui/lib/elements";
import { PEOPLE } from "../blocks/data";

export default () =>
  avatarStack({
    avatars: PEOPLE.map((p) => ({ image: p.avatar })),
    size: 14,
    overlap: 6,
    max: 4,
    x: 70,
    y: 1,
    align: Align.end,
    front: Align.end,
    radius: 3,
  });
