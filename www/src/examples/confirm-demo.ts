import { color } from "@ui/lib/theme";
import { banner, confirm } from "@ui/overlay";
import { picture, pictureOf, Picture } from "@ui/picture";
import { Key, type Input } from "@/display/input";
import { MIRA } from "../blocks/data";

export default (_t: number, input?: Input) => {
  const last = input?.events.at(-1)?.key;
  const content = picture({ picture: pictureOf(MIRA.avatar, Picture.empty), status: MIRA.status });
  if (last === Key.ok) return [...content, ...banner({ title: "Removed", color: color.error })];
  if (last === Key.back) return content;
  return [...content, ...confirm({ question: "Remove Mira?" })];
};

export const interactive = true;
