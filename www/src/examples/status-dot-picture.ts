import { Status } from "@ui/lib/theme";
import { picture, pictureOf, Picture } from "@ui/picture";
import { MIRA } from "../blocks/data";
import { pick, type Input } from "@/display/input";

const statuses = Object.keys(Status) as Status[];

export default (t: number, input?: Input) =>
  picture({
    picture: pictureOf(MIRA.avatar, Picture.empty),
    x: 29,
    status: statuses[pick(input, t, statuses.length, 1500)],
  });

export const interactive = true;
