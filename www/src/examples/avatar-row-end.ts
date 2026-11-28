import { avatarRow } from "@ui/avatar";
import { Align } from "@ui/lib/elements";
import { PEOPLE } from "../blocks/data";

export default () =>
  avatarRow({
    avatars: PEOPLE.slice(0, 3).map((p) => ({ image: p.face, status: p.status })),
    x: 71,
    align: Align.end,
    gap: 2,
  });
